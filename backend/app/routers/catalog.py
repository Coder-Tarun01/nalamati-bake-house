import uuid

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import delete, func, select, update
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import AdminUser, Category, Product
from ..schemas import CatalogImportIn, CatalogOut, CategoryIn, MessageOut, ProductIn, ProductOut
from ..security import get_current_admin
from ..seed import load_seed_catalog

router = APIRouter(prefix="/api", tags=["catalog"])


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


@router.post("/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(
    payload: ProductIn,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> ProductOut:
    _assert_category_exists(db, payload.category)

    product = Product(id=f"p-{uuid.uuid4().hex[:12]}", **payload.model_dump())
    db.add(product)
    db.commit()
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

    for field, value in payload.model_dump().items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)
    return ProductOut.model_validate(product)


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(
    product_id: str,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> Response:
    product = _get_product(db, product_id)
    db.delete(product)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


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
    db.commit()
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
    db.commit()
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
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
@router.post("/catalog/reset", response_model=CatalogOut)
def reset_catalog(
    db: Session = Depends(get_db), _: AdminUser = Depends(get_current_admin)
) -> CatalogOut:
    """Restores the catalogue shipped in backend/app/seed/catalog.json."""
    load_seed_catalog(db)
    db.commit()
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

    db.execute(delete(Product))
    db.execute(delete(Category))
    for index, name in enumerate(categories):
        db.add(Category(name=name, position=index))
    db.flush()

    for product in payload.products:
        db.add(Product(**product.model_dump()))

    db.commit()
    return _read_catalog(db)
