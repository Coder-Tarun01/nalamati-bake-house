import json
from pathlib import Path

from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from .config import settings
from .models import AdminUser, Category, Product, ServiceArea
from .security import hash_password

SEED_FILE = Path(__file__).parent / "seed" / "catalog.json"

# First delivery zone — the bakery's home city.
DEFAULT_SERVICE_AREA = {
    "name": "Kakinada",
    "latitude": 16.9891,
    "longitude": 82.2475,
    "radius_km": 15.0,
    "is_active": True,
}


def _load_seed() -> dict:
    if not SEED_FILE.exists():
        return {"categories": [], "products": []}
    return json.loads(SEED_FILE.read_text(encoding="utf-8"))


def load_seed_catalog(db: Session) -> None:
    """(Re)inserts the catalogue shipped with the site."""
    data = _load_seed()

    db.execute(delete(Product))
    db.execute(delete(Category))

    for index, name in enumerate(data.get("categories", [])):
        db.add(Category(name=name, position=index))
    db.flush()

    for product in data.get("products", []):
        db.add(
            Product(
                id=product["id"],
                name=product["name"],
                category=product["category"],
                description=product.get("description", ""),
                price=product.get("price", 0),
                price_display=product.get("priceDisplay"),
                unit=product.get("unit"),
                image=product.get("image", ""),
                is_best_seller=product.get("isBestSeller", False),
                is_eggless_available=product.get("isEgglessAvailable", False),
                is_chefs_special=product.get("isChefsSpecial", False),
                flavors=product.get("flavors", []),
                sizes=product.get("sizes", []),
                preparation_time=product.get("preparationTime"),
            )
        )


def seed_database(db: Session) -> None:
    """Creates the admin account and the starter catalogue on a fresh database."""
    if db.scalar(select(func.count()).select_from(AdminUser)) == 0:
        db.add(
            AdminUser(
                username=settings.admin_username,
                password_hash=hash_password(settings.admin_password),
            )
        )

    if db.scalar(select(func.count()).select_from(Category)) == 0:
        load_seed_catalog(db)

    if db.scalar(select(func.count()).select_from(ServiceArea)) == 0:
        db.add(ServiceArea(**DEFAULT_SERVICE_AREA))

    db.commit()
