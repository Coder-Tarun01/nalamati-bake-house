import time
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from sqlalchemy.exc import OperationalError

from .config import settings
from .database import Base, SessionLocal, engine
from .media import ensure_media_dirs, media_root
from .routers import auth, catalog, gallery, service_areas, testimonials, uploads
from .seed import seed_database

# Columns added after the first release. `create_all` only creates missing tables, so an existing
# database needs these ALTERs (the project deliberately ships without Alembic).
_LIGHT_MIGRATIONS = (
    "ALTER TABLE products ADD COLUMN IF NOT EXISTS price_full NUMERIC(10, 2)",
    "ALTER TABLE products ADD COLUMN IF NOT EXISTS eggless_surcharge NUMERIC(10, 2) NOT NULL DEFAULT 50",
    "ALTER TABLE products ADD COLUMN IF NOT EXISTS eggless_surcharge_full NUMERIC(10, 2) NOT NULL DEFAULT 100",
    # Sub-categories were removed from the catalogue model.
    "DROP TABLE IF EXISTS subcategories",
    # Service areas are now plain `locality` + `pincode` rows, so the interim `delivery_areas`
    # table is obsolete (its data is re-seeded from the canonical Kakinada list).
    "DROP TABLE IF EXISTS delivery_areas",
    # The very first release stored geocoded radius zones in `service_areas` (latitude,
    # longitude, radius_km). That shape cannot be migrated in place — drop it so it is
    # recreated with the locality/pincode columns below.
    """
    DO $$
    BEGIN
        IF EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'service_areas'
              AND column_name IN ('latitude', 'radius_km')
        ) THEN
            DROP TABLE service_areas;
        END IF;
    END $$;
    """,
)


def apply_light_migrations() -> None:
    with engine.begin() as connection:
        for statement in _LIGHT_MIGRATIONS:
            connection.execute(text(statement))


def initialize_database(attempts: int = 10, delay_seconds: float = 2.0) -> None:
    """Creates the schema and seeds it, retrying while Postgres boots."""
    for attempt in range(1, attempts + 1):
        try:
            Base.metadata.create_all(bind=engine)
            apply_light_migrations()
            # A legacy `service_areas` table may have been dropped above — recreate anything
            # missing so the new locality/pincode shape is guaranteed before seeding.
            Base.metadata.create_all(bind=engine)
            with SessionLocal() as db:
                seed_database(db)
            return
        except OperationalError:
            if attempt == attempts:
                raise
            time.sleep(delay_seconds)


@asynccontextmanager
async def lifespan(_: FastAPI):
    initialize_database()
    yield


app = FastAPI(
    title="Nalamati's Bake House API",
    description="Catalogue and admin API for the bakery website.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(catalog.router)
app.include_router(gallery.router)
app.include_router(testimonials.router)
app.include_router(service_areas.router)
app.include_router(uploads.router)

# Uploaded product photos: served straight from `media/` (nginx proxies /media/ to this app).
ensure_media_dirs()
app.mount(settings.media_url_path, StaticFiles(directory=media_root()), name="media")


@app.get("/api/health", tags=["meta"])
def health() -> dict[str, str]:
    return {"status": "ok"}
