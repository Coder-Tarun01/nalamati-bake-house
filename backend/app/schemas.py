from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class CamelModel(BaseModel):
    """Serialises to camelCase so the React app can consume the API directly."""

    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,
        protected_namespaces=(),
    )


class ProductBase(CamelModel):
    name: str = Field(min_length=1, max_length=160)
    category: str = Field(min_length=1, max_length=80)
    description: str = ""
    # `price` is the 500g price; `price_full` is the 1kg price.
    price: float = Field(ge=0)
    price_full: float | None = Field(default=None, ge=0)
    price_display: str | None = None
    unit: str | None = None
    image: str = ""
    is_best_seller: bool = False
    # Eggless option available. Chocolate cakes must keep this false (API-enforced).
    is_eggless_available: bool = False
    # Surcharge added for an eggless cake, per size.
    eggless_surcharge: float = Field(default=50, ge=0)
    eggless_surcharge_full: float = Field(default=100, ge=0)
    is_chefs_special: bool = False
    flavors: list[str] = Field(default_factory=list)
    sizes: list[str] = Field(default_factory=list)
    preparation_time: str | None = None


class ProductIn(ProductBase):
    pass


class ProductOut(ProductBase):
    id: str


class CatalogOut(CamelModel):
    products: list[ProductOut]
    categories: list[str]


class CategoryIn(CamelModel):
    name: str = Field(min_length=1, max_length=80)


class LoginOut(CamelModel):
    access_token: str
    token_type: str = "bearer"
    username: str
    expires_in: int


class CredentialsOut(CamelModel):
    username: str


class ChangePasswordIn(CamelModel):
    current_password: str
    new_password: str = Field(min_length=8, max_length=128)


class CatalogImportIn(CamelModel):
    products: list[ProductOut]
    categories: list[str]


class MessageOut(CamelModel):
    detail: str


class UploadOut(CamelModel):
    """Result of a file upload: public URL plus the stored size in bytes."""

    url: str
    size: int


# --------------------------------------------------------------------------- #
# Gallery & testimonials (both fully admin managed — no sample rows are seeded)
# --------------------------------------------------------------------------- #
GALLERY_CATEGORIES = (
    "Birthday Cakes",
    "Chocolate Cakes",
    "Pastries",
    "Bakery Items",
    "Custom Cake Designs",
    "Storefront",
)


class GalleryItemIn(CamelModel):
    title: str = Field(min_length=1, max_length=160)
    category: str = Field(default="Custom Cake Designs", max_length=60)
    description: str = ""
    image: str = Field(min_length=1, max_length=2000)
    tags: list[str] = Field(default_factory=list)


class GalleryItemOut(GalleryItemIn):
    id: str
    position: int = 0


class TestimonialIn(CamelModel):
    customer_name: str = Field(min_length=1, max_length=120)
    location: str = ""
    occasion: str = ""
    rating: int = Field(default=5, ge=1, le=5)
    review: str = Field(min_length=1)
    date_label: str = ""
    is_verified: bool = True


class TestimonialOut(TestimonialIn):
    id: str
    position: int = 0


# --------------------------------------------------------------------------- #
# Delivery service areas (locality + pincode)
# --------------------------------------------------------------------------- #
class ServiceAreaIn(CamelModel):
    """Admin payload for one deliverable locality."""

    locality: str = Field(min_length=2, max_length=160)
    pincode: str = Field(pattern=r"^\d{6}$")
    is_active: bool = True


class ServiceAreaUpdate(CamelModel):
    locality: str | None = Field(default=None, min_length=2, max_length=160)
    pincode: str | None = Field(default=None, pattern=r"^\d{6}$")
    is_active: bool | None = None


class ServiceAreaOut(CamelModel):
    id: int
    locality: str
    pincode: str
    is_active: bool


class ServiceAreaValidateIn(CamelModel):
    """Checkout sends the service-area row the customer picked in the dropdown."""

    service_area_id: int


class ServiceabilityOut(CamelModel):
    serviceable: bool
    locality: str | None = None
    pincode: str | None = None
    message: str

