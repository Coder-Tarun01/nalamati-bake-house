import asyncio
import json
import uuid

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.responses import StreamingResponse
from sqlalchemy import delete, func, select, update
from sqlalchemy.orm import Session

from ..database import get_db
from ..events import bump_catalog_version, catalog_version, versions
from ..media import remove_media_image
from ..models import AdminUser, Category, Product
from ..schemas import CatalogImportIn, CatalogOut, CategoryIn, MessageOut, ProductIn, ProductOut
from ..security import get_current_admin
from ..seed import load_seed_catalog

router = APIRouter(prefix="/api", tags=["catalog"])

# Any of these in the name/flavours means the cake is chocolate-based and can never be eggless.
CHOCOLATE_MARKERS = ("choc", "truffle")


def _commit(db: Session) -> None:
    """Persists a catalogue change and notifies every connected client (SSE)."""
    db.commit()
    bump_catalog_version()


def _assert_eggless_rule(payload: ProductIn) -> None:
    """Strict rule: chocolate cakes have no eggless option."""
    haystack = " ".join([payload.name, *payload.flavors]).lower()
    if payload.is_eggless_available and any(marker in haystack for marker in CHOCOLATE_MARKERS):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Chocolate cakes cannot be offered as eggless",
        )


def _read_catalog(db: Session) -> CatalogOut:
    products = db.scalars(select(Product).order_by(Product.created_at.desc(), Product.name)).all()
    categories = db.scalars(select(Category).order_by(Category.position, Category.name)).all()
    return CatalogOut(
        products=[ProductOut.model_validate(product) for product in products],
        categories=[category.name for category in categories],
    )


def _assert_category_exists(db: Session, name: str) -> None:
    if db.get(Category, name) is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=f'Unknown category "{name}"'
        )


def _get_product(db: Session, product_id: str) -> Product:
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    return product


@router.get("/catalog", response_model=CatalogOut)
def read_catalog(db: Session = Depends(get_db)) -> CatalogOut:
    """Public endpoint used by the storefront and the admin panel."""
    return _read_catalog(db)


@router.get("/catalog/version")
def read_catalog_version() -> dict:
    """Cheap polling fallback for clients that cannot hold an EventSource open."""
    version, updated_at = catalog_version()
    return {"version": version, "updatedAt": updated_at}


@router.get("/catalog/stream")
async def stream_catalog(request: Request) -> StreamingResponse:
    """Server-Sent Events: one connection pushing every content topic.

    Frames: `catalogue`, `gallery`, `testimonials`. Each connected device (storefront tabs, other
    admin sessions) refetches only the topic it cares about, so changes appear everywhere within
    about a second — no page reload needed.
    """

    async def event_source():
        seen: dict[str, int] = {topic: -1 for topic in versions()}
        seconds_since_heartbeat = 0

        # First frames are immediate so a fresh client syncs as soon as it connects.
        while True:
            if await request.is_disconnected():
                break

            changed = False
            for topic, (version, updated_at) in versions().items():
                if version != seen[topic]:
                    seen[topic] = version
                    payload = json.dumps({"version": version, "updatedAt": updated_at})
                    yield f"event: {topic}\ndata: {payload}\n\n"
                    changed = True

            if changed:
                seconds_since_heartbeat = 0
            else:
                seconds_since_heartbeat += 1
                if seconds_since_heartbeat >= 15:
                    seconds_since_heartbeat = 0
                    yield ": keep-alive\n\n"

            await asyncio.sleep(1)

    return StreamingResponse(
        event_source(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-transform",
            "Connection": "keep-alive",
            # nginx must not buffer the stream.
            "X-Accel-Buffering": "no",
        },
    )


@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(
    payload: ProductIn,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> ProductOut:
    _assert_category_exists(db, payload.category)
    _assert_eggless_rule(payload)

    product = Product(id=f"p-{uuid.uuid4().hex[:12]}", **payload.model_dump())
    db.add(product)
    _commit(db)
    db.refresh(product)
    return ProductOut.model_validate(product)


@router.put("/products/{product_id}", response_model=ProductOut)
def update_product(
    product_id: str,
    payload: ProductIn,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> ProductOut:
    product = _get_product(db, product_id)
    _assert_category_exists(db, payload.category)
    _assert_eggless_rule(payload)

    previous_image = product.image
    for field, value in payload.model_dump().items():
        setattr(product, field, value)

    _commit(db)
    db.refresh(product)

    # Replacing a photo leaves the previous upload behind — remove it.
    if previous_image != product.image:
        remove_media_image(previous_image)

    return ProductOut.model_validate(product)


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: str,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> Response:
    product = _get_product(db, product_id)
    image = product.image
    db.delete(product)
    _commit(db)
    # Uploaded photos are real files, so drop the one this row owned.
    remove_media_image(image)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.delete("/products", response_model=CatalogOut)
def delete_all_products(
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> CatalogOut:
    """Empties the product catalogue in one go. Categories and service areas are kept."""
    images = list(db.scalars(select(Product.image)))
    db.execute(delete(Product))
    _commit(db)
    # Uploaded photos would otherwise linger in media/products forever.
    for image in images:
        remove_media_image(image)
    return _read_catalog(db)


@router.post("/categories", response_model=MessageOut, status_code=status.HTTP_201_CREATED)
def create_category(
    payload: CategoryIn,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> MessageOut:
    name = payload.name.strip()
    if not name:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Category name is required")

    duplicate = db.scalar(select(Category.name).where(func.lower(Category.name) == name.lower()))
    if duplicate is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="That category already exists")

    position = (db.scalar(select(func.max(Category.position))) or 0) + 1
    db.add(Category(name=name, position=position))
    _commit(db)
    return MessageOut(detail=name)


@router.patch("/categories/{name}", response_model=MessageOut)
def rename_category(
    name: str,
    payload: CategoryIn,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> MessageOut:
    if db.get(Category, name) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")

    new_name = payload.name.strip()
    if not new_name:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Category name is required")
    if new_name != name and db.get(Category, new_name) is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="That category already exists")

    # A single UPDATE statement lets Postgres cascade the new name onto every product.
    db.execute(update(Category).where(Category.name == name).values(name=new_name))
    _commit(db)
    return MessageOut(detail=new_name)


@router.delete("/categories/{name}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(
    name: str,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> Response:
    category = db.get(Category, name)
    if category is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")

    used = db.scalar(select(func.count()).select_from(Product).where(Product.category == name)) or 0
    if used:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"{used} product(s) still use this category",
        )

    db.delete(category)
    _commit(db)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/catalog/reset", response_model=CatalogOut)
def reset_catalog(
    db: Session = Depends(get_db), _: AdminUser = Depends(get_current_admin)
) -> CatalogOut:
    """Restores the catalogue shipped in backend/app/seed/catalog.json."""
    load_seed_catalog(db)
    _commit(db)
    return _read_catalog(db)


@router.post("/catalog/import", response_model=CatalogOut)
def import_catalog(
    payload: CatalogImportIn,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> CatalogOut:
    categories = list(dict.fromkeys(name.strip() for name in payload.categories if name.strip()))
    if not categories:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="At least one category is required"
        )

    for product in payload.products:
        if product.category not in categories:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f'Product "{product.name}" uses unknown category "{product.category}"',
            )

    # NOTE: uploaded photos are intentionally left on disk here — an exported catalogue can be
    # re-imported verbatim, and its image URLs point at those same files.
    db.execute(delete(Product))
    db.execute(delete(Category))
    for index, name in enumerate(categories):
        db.add(Category(name=name, position=index))
    db.flush()

    for product in payload.products:
        db.add(Product(**product.model_dump()))

    _commit(db)
    return _read_catalog(db)
