from datetime import datetime

from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class AdminUser(Base):
    __tablename__ = "admin_users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    username: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class Category(Base):
    __tablename__ = "categories"

    # The category name is the natural key — products reference it directly and the
    # database cascades renames, so "rename category" stays atomic.
    name: Mapped[str] = mapped_column(String(80), primary_key=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    products: Mapped[list["Product"]] = relationship(back_populates="category_ref", passive_deletes=True)


class ServiceArea(Base):
    """A locality the bakery delivers to — a locality name plus its postal code (PIN).

    The owner maintains this list in the admin panel and checkout shows exactly these
    localities in a searchable, mandatory dropdown. No map data or geocoding is involved.
    """

    __tablename__ = "service_areas"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    locality: Mapped[str] = mapped_column(String(160), unique=True, index=True)
    pincode: Mapped[str] = mapped_column(String(10))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class GalleryItem(Base):
    """A photo shown on the public gallery page — created from the admin panel."""

    __tablename__ = "gallery_items"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    title: Mapped[str] = mapped_column(String(160))
    category: Mapped[str] = mapped_column(String(60), default="Custom Cake Designs")
    description: Mapped[str] = mapped_column(Text, default="")
    image: Mapped[str] = mapped_column(Text, default="")
    tags: Mapped[list] = mapped_column(JSONB, default=list)
    position: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class Testimonial(Base):
    """A customer review shown on the public testimonials page (admin managed)."""

    __tablename__ = "testimonials"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    customer_name: Mapped[str] = mapped_column(String(120))
    location: Mapped[str] = mapped_column(String(120), default="")
    occasion: Mapped[str] = mapped_column(String(120), default="")
    rating: Mapped[int] = mapped_column(Integer, default=5)
    review: Mapped[str] = mapped_column(Text)
    date_label: Mapped[str] = mapped_column(String(80), default="")
    is_verified: Mapped[bool] = mapped_column(Boolean, default=True)
    position: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


class Product(Base):
    __tablename__ = "products"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    name: Mapped[str] = mapped_column(String(160), index=True)
    category: Mapped[str] = mapped_column(
        ForeignKey("categories.name", onupdate="CASCADE", ondelete="RESTRICT"), index=True
    )
    description: Mapped[str] = mapped_column(Text, default="")
    # Base price = 500g. `price_full` = 1kg (admin sets it; the UI shows both).
    price: Mapped[float] = mapped_column(Numeric(10, 2), default=0)
    price_full: Mapped[float | None] = mapped_column(Numeric(10, 2), nullable=True)
    price_display: Mapped[str | None] = mapped_column(String(40), nullable=True)
    unit: Mapped[str | None] = mapped_column(String(120), nullable=True)
    image: Mapped[str] = mapped_column(Text, default="")
    is_best_seller: Mapped[bool] = mapped_column(Boolean, default=False)
    # "Eggless option offered" — never for chocolate cakes (enforced in the API).
    is_eggless_available: Mapped[bool] = mapped_column(Boolean, default=False)
    # Surcharge added when the customer picks eggless: 500g / 1kg.
    eggless_surcharge: Mapped[float] = mapped_column(Numeric(10, 2), default=50)
    eggless_surcharge_full: Mapped[float] = mapped_column(Numeric(10, 2), default=100)
    is_chefs_special: Mapped[bool] = mapped_column(Boolean, default=False)
    flavors: Mapped[list] = mapped_column(JSONB, default=list)
    sizes: Mapped[list] = mapped_column(JSONB, default=list)
    preparation_time: Mapped[str | None] = mapped_column(String(120), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    category_ref: Mapped[Category] = relationship(back_populates="products")
