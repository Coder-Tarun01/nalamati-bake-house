import json
from pathlib import Path

from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from .config import settings
from .models import AdminUser, Category, Product, ServiceArea
from .security import hash_password

SEED_FILE = Path(__file__).parent / "seed" / "catalog.json"

# Kakinada service areas seeded on a fresh database — the verified locality → PIN list.
# Seeding is idempotent (matched on the unique `locality`), so restarts never duplicate rows
# and rows the owner renamed, re-PINed or paused are left untouched.
DEFAULT_SERVICE_AREAS = [
    {"locality": "Auto Nagar", "pincode": "533001"},
    {"locality": "Ayodhya Nagar", "pincode": "533001"},
    {"locality": "G O Colony", "pincode": "533001"},
    {"locality": "Kakinada Industrial Area", "pincode": "533001"},
    {"locality": "Kakinada Port", "pincode": "533001"},
    {"locality": "Pallamraju Nagar", "pincode": "533001"},
    {"locality": "Perrajupeta", "pincode": "533001"},
    {"locality": "Ramakrishna Rao Peta", "pincode": "533001"},
    {"locality": "Revenue Colony", "pincode": "533001"},
    {"locality": "Sanjay Nagar PHC", "pincode": "533001"},
    {"locality": "Shanti Nagar", "pincode": "533001"},
    {"locality": "Surya Rao Peta", "pincode": "533001"},
    {"locality": "Suryanarayana Puram", "pincode": "533001"},
    {"locality": "Jagannaickpur", "pincode": "533002"},
    {"locality": "Yetimoga", "pincode": "533002"},
    {"locality": "Ashok Nagar", "pincode": "533003"},
    {"locality": "Bank Colony", "pincode": "533003"},
    {"locality": "Burma Colony", "pincode": "533003"},
    {"locality": "Dwaraka Nagar", "pincode": "533003"},
    {"locality": "G.P.T. Colony", "pincode": "533003"},
    {"locality": "Gudari Gunta", "pincode": "533003"},
    {"locality": "Jawaharlal Nehru Technological University", "pincode": "533003"},
    {"locality": "Kannayya Kapu Nagar", "pincode": "533003"},
    {"locality": "Kondayya Palem", "pincode": "533003"},
    {"locality": "Narasanna Nagar", "pincode": "533003"},
    {"locality": "Rajendra Nagar", "pincode": "533003"},
    {"locality": "Rajeshwari Nagar", "pincode": "533003"},
    {"locality": "Rammohanraja Nagar", "pincode": "533003"},
    {"locality": "Ranga Rao Nagar", "pincode": "533003"},
    {"locality": "Sasikanth Nagar", "pincode": "533003"},
    {"locality": "SBI Officers Colony", "pincode": "533003"},
    {"locality": "Siddartha Nagar", "pincode": "533003"},
    {"locality": "Suresh Nagar", "pincode": "533003"},
    {"locality": "Gandhi Nagar", "pincode": "533004"},
    {"locality": "Pratap Nagar", "pincode": "533004"},
    {"locality": "Rama Rao Peta", "pincode": "533004"},
    {"locality": "Anjaneya Nagar", "pincode": "533005"},
    {"locality": "FCI Colony", "pincode": "533005"},
    {"locality": "Lalitha Nagar", "pincode": "533005"},
    {"locality": "Nemam", "pincode": "533005"},
    {"locality": "Panasapadu", "pincode": "533005"},
    {"locality": "Panduru", "pincode": "533005"},
    {"locality": "Police Quarters", "pincode": "533005"},
    {"locality": "Ramanayyapeta", "pincode": "533005"},
    {"locality": "Rayudupalem", "pincode": "533005"},
    {"locality": "Sarpavaram", "pincode": "533005"},
    {"locality": "SBI Employees Colony", "pincode": "533005"},
    {"locality": "Thammavaram", "pincode": "533005"},
    {"locality": "Vakalapudi", "pincode": "533005"},
    {"locality": "Indra Palem", "pincode": "533006"},
    {"locality": "Karakuduru", "pincode": "533006"},
    {"locality": "Repuru", "pincode": "533006"},
    {"locality": "Aratlakatta", "pincode": "533016"},
    {"locality": "Drivers Colony", "pincode": "533016"},
    {"locality": "Kovvuru", "pincode": "533016"},
    {"locality": "Nadakuduru", "pincode": "533016"},
    {"locality": "Penuguduru", "pincode": "533016"},
    {"locality": "Turangi", "pincode": "533016"},
    {"locality": "Obja Township - Chollangi", "pincode": "533461"},
    {"locality": "Karapa", "pincode": "533462"},
    {"locality": "Sahapuram", "pincode": "533462"},
]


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
                price_full=product.get("priceFull"),
                eggless_surcharge=product.get("egglessSurcharge", 50),
                eggless_surcharge_full=product.get("egglessSurchargeFull", 100),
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

    # Idempotent seed: insert only the localities that are missing (case-insensitive match on the
    # unique `locality` column), so restarts never create duplicates and local edits survive.
    existing_localities = {name.lower() for name in db.scalars(select(ServiceArea.locality))}
    for area in DEFAULT_SERVICE_AREAS:
        if area["locality"].lower() not in existing_localities:
            db.add(ServiceArea(locality=area["locality"], pincode=area["pincode"]))

    db.commit()
