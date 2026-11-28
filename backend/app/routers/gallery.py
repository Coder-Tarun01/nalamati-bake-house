"""Gallery photos — public read + admin CRUD.

The site ships **without** sample photos: the gallery is empty until the owner adds real ones from
Admin → Gallery. Photos are uploaded to `media/gallery` and referenced by their public URL.
"""

import uuid

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..database import get_db
from ..events import bump
from ..media import GALLERY_IMAGE_SUBDIR, remove_media_image
from ..models import AdminUser, GalleryItem
from ..schemas import GalleryItemIn, GalleryItemOut
from ..security import get_current_admin

router = APIRouter(prefix="/api/gallery", tags=["gallery"])

def _commit(db: Session) -> None:
    """Persists the change and pushes an SSE `gallery` frame to every open device."""
    db.commit()
    bump("gallery")


def _get_item(db: Session, item_id: str) -> GalleryItem:
    item = db.get(GalleryItem, item_id)
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Gallery item not found")
    return item


@router.get("", response_model=list[GalleryItemOut])
def list_gallery(db: Session = Depends(get_db)) -> list[GalleryItemOut]:
    """Public: every gallery photo, in the order the owner arranged them."""
    items = db.scalars(
        select(GalleryItem).order_by(GalleryItem.position, GalleryItem.created_at)
    ).all()
    return [GalleryItemOut.model_validate(item) for item in items]


@router.post("", response_model=GalleryItemOut, status_code=status.HTTP_201_CREATED)
def create_gallery_item(
    payload: GalleryItemIn,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> GalleryItemOut:
    next_position = (db.scalar(select(func.coalesce(func.max(GalleryItem.position), -1))) or -1) + 1

    item = GalleryItem(
        id=uuid.uuid4().hex,
        title=payload.title.strip(),
        category=payload.category.strip() or "Custom Cake Designs",
        description=payload.description.strip(),
        image=payload.image.strip(),
        tags=[tag.strip() for tag in payload.tags if tag.strip()],
        position=next_position,
    )
    db.add(item)
    _commit(db)
    db.refresh(item)
    return GalleryItemOut.model_validate(item)


@router.put("/{item_id}", response_model=GalleryItemOut)
def update_gallery_item(
    item_id: str,
    payload: GalleryItemIn,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> GalleryItemOut:
    item = _get_item(db, item_id)
    previous_image = item.image

    item.title = payload.title.strip()
    item.category = payload.category.strip() or "Custom Cake Designs"
    item.description = payload.description.strip()
    item.image = payload.image.strip()
    item.tags = [tag.strip() for tag in payload.tags if tag.strip()]

    _commit(db)
    db.refresh(item)

    # Replacing the photo leaves the old upload orphaned — clean it up.
    if previous_image and previous_image != item.image:
        remove_media_image(previous_image, GALLERY_IMAGE_SUBDIR)

    return GalleryItemOut.model_validate(item)


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_gallery_item(
    item_id: str,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> Response:
    item = _get_item(db, item_id)
    image = item.image
    db.delete(item)
    _commit(db)
    remove_media_image(image, GALLERY_IMAGE_SUBDIR)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
