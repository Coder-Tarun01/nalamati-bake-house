import uuid

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status

from ..config import settings
from ..media import (
    ALLOWED_IMAGE_TYPES,
    GALLERY_IMAGE_SUBDIR,
    PRODUCT_IMAGE_SUBDIR,
    image_dir,
    looks_like_image,
    public_url,
)
from ..models import AdminUser
from ..schemas import UploadOut
from ..security import get_current_admin

router = APIRouter(prefix="/api/uploads", tags=["uploads"])


async def _store_image(file: UploadFile, subdir: str) -> UploadOut:
    """Validates an uploaded image and writes it to `media/<subdir>`."""
    extension = ALLOWED_IMAGE_TYPES.get((file.content_type or "").lower())
    if extension is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PNG, JPEG or WebP images are supported",
        )

    max_bytes = settings.max_upload_mb * 1024 * 1024
    data = await file.read(max_bytes + 1)

    if not data:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="The selected file is empty")
    if len(data) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Images must be {settings.max_upload_mb} MB or smaller",
        )
    if not looks_like_image(data[:12], extension):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="That file is not a valid image",
        )

    filename = f"{uuid.uuid4().hex}{extension}"
    (image_dir(subdir) / filename).write_bytes(data)
    return UploadOut(url=public_url(filename, subdir), size=len(data))


@router.post(
    "/product-image", response_model=UploadOut, status_code=status.HTTP_201_CREATED
)
async def upload_product_image(
    file: UploadFile = File(..., description="PNG, JPEG or WebP image"),
    _: AdminUser = Depends(get_current_admin),
) -> UploadOut:
    """Stores a product photo in `media/products` and returns the URL to save on the product."""
    return await _store_image(file, PRODUCT_IMAGE_SUBDIR)


@router.post("/gallery-image", response_model=UploadOut, status_code=status.HTTP_201_CREATED)
async def upload_gallery_image(
    file: UploadFile = File(..., description="PNG, JPEG or WebP image"),
    _: AdminUser = Depends(get_current_admin),
) -> UploadOut:
    """Stores a gallery photo in `media/gallery` and returns the URL to save on the gallery item."""
    return await _store_image(file, GALLERY_IMAGE_SUBDIR)
