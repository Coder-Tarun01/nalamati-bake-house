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
    price: float = Field(ge=0)
    price_display: str | None = None
    unit: str | None = None
    image: str = ""
    is_best_seller: bool = False
    is_eggless_available: bool = False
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


# --------------------------------------------------------------------------- #
# Delivery service areas
# --------------------------------------------------------------------------- #
class ServiceAreaBase(CamelModel):
    name: str = Field(min_length=1, max_length=120)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    radius_km: float = Field(gt=0, le=200)
    is_active: bool = True


class ServiceAreaIn(ServiceAreaBase):
    pass


class ServiceAreaUpdate(CamelModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)
    radius_km: float | None = Field(default=None, gt=0, le=200)
    is_active: bool | None = None


class ServiceAreaOut(ServiceAreaBase):
    id: int


class ServiceabilityCheckIn(CamelModel):
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


class ServiceabilityOut(CamelModel):
    serviceable: bool
    area_name: str | None = None
    distance_km: float | None = None
    radius_km: float | None = None
    message: str


class GeocodeResult(CamelModel):
    display_name: str
    latitude: float
    longitude: float
    kind: str | None = None
