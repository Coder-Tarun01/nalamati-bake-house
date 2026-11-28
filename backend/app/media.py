"""Local file storage for uploaded images.

Product photos are kept as plain files next to the API code (`backend/media/products`) instead of
being stored in Postgres or hot-linked from third parties. In Docker the folder is bind-mounted to
`./backend/media`, so uploads live in the repo and survive image rebuilds.
"""

from pathlib import Path

from .config import settings

PRODUCT_IMAGE_SUBDIR = "products"
GALLERY_IMAGE_SUBDIR = "gallery"

# content-type -> canonical extension
ALLOWED_IMAGE_TYPES: dict[str, str] = {
    "image/png": ".png",
    "image/jpeg": ".jpg",
    "image/webp": ".webp",
}


def media_root() -> Path:
    """Absolute path of the media folder."""
    return Path(settings.media_root).resolve()


def image_dir(subdir: str = PRODUCT_IMAGE_SUBDIR) -> Path:
    """`media/<subdir>`, created on demand."""
    directory = media_root() / subdir
    directory.mkdir(parents=True, exist_ok=True)
    return directory


def product_images_dir() -> Path:
    """`media/products`, created on demand."""
    return image_dir(PRODUCT_IMAGE_SUBDIR)


def gallery_images_dir() -> Path:
    """`media/gallery`, created on demand."""
    return image_dir(GALLERY_IMAGE_SUBDIR)


def ensure_media_dirs() -> None:
    """Called at startup so a freshly mounted (empty) volume still has its folders."""
    product_images_dir()
    gallery_images_dir()


def public_url(filename: str, subdir: str = PRODUCT_IMAGE_SUBDIR) -> str:
    """URL the browser uses to fetch an uploaded file."""
    return f"{settings.media_url_path.rstrip('/')}/{subdir}/{filename}"


def looks_like_image(head: bytes, extension: str) -> bool:
    """Cheap magic-number check — the declared content-type alone is not trustworthy."""
    if extension == ".webp":
        return head[:4] == b"RIFF" and head[8:12] == b"WEBP"
    if extension == ".jpg":
        return head[:3] == b"\xff\xd8\xff"
    return head[:8] == b"\x89PNG\r\n\x1a\n"


def remove_media_image(url: str | None, subdir: str = PRODUCT_IMAGE_SUBDIR) -> None:
    """Deletes the uploaded file behind `url`.

    External images (Unsplash URLs, data URIs, …) are ignored so deleting a record never touches
    anything the API did not create.
    """
    if not url:
        return

    prefix = f"{settings.media_url_path.rstrip('/')}/{subdir}/"
    if not url.startswith(prefix):
        return

    filename = url[len(prefix):]
    if filename != Path(filename).name:  # path-traversal guard
        return

    directory = image_dir(subdir)
    target = (directory / filename).resolve()
    if not target.is_relative_to(directory):
        return

    target.unlink(missing_ok=True)
