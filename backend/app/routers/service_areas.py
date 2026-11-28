"""Delivery service areas: the Kakinada localities the bakery delivers to.

Each row is a locality name plus its 6-digit PIN code — no coordinates, no geocoding.
Checkout renders the **active** rows in a searchable, mandatory dropdown, and
`POST /api/service-areas/validate` is the strict gate applied when an order is placed:

* unknown id            → 404 with "Service not available at this area"
* existing but inactive → 409 with "Service not available at this area"
* active                → 200 with the locality + pincode the order is accepted for
"""

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import AdminUser, ServiceArea
from ..schemas import (
    ServiceabilityOut,
    ServiceAreaIn,
    ServiceAreaOut,
    ServiceAreaUpdate,
    ServiceAreaValidateIn,
)
from ..security import get_current_admin

router = APIRouter(prefix="/api/service-areas", tags=["service-areas"])

# Returned to the storefront whenever the chosen locality is unknown or switched off.
OUT_OF_AREA_MESSAGE = "Service not available at this area"


def _get_area(db: Session, area_id: int) -> ServiceArea:
    area = db.get(ServiceArea, area_id)
    if area is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service area not found")
    return area


def _assert_unique_locality(db: Session, locality: str, exclude_id: int | None = None) -> None:
    existing = db.scalar(
        select(ServiceArea).where(func.lower(ServiceArea.locality) == locality.lower())
    )
    if existing is not None and existing.id != exclude_id:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f'"{locality}" is already in the service area list',
        )


def _clean_pincode(pincode: str) -> str:
    digits = pincode.strip()
    if not (len(digits) == 6 and digits.isdigit()):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="PIN code must be exactly 6 digits (for example 533005).",
        )
    return digits


@router.get("", response_model=list[ServiceAreaOut])
def list_active_areas(db: Session = Depends(get_db)) -> list[ServiceAreaOut]:
    """Public: every *active* locality — this is what the checkout dropdown offers."""
    areas = db.scalars(
        select(ServiceArea).where(ServiceArea.is_active.is_(True)).order_by(ServiceArea.locality)
    ).all()
    return [ServiceAreaOut.model_validate(area) for area in areas]


@router.get("/all", response_model=list[ServiceAreaOut])
def list_all_areas(
    db: Session = Depends(get_db), _: AdminUser = Depends(get_current_admin)
) -> list[ServiceAreaOut]:
    """Admin: every locality, inactive ones included."""
    areas = db.scalars(select(ServiceArea).order_by(ServiceArea.locality)).all()
    return [ServiceAreaOut.model_validate(area) for area in areas]


@router.post("", response_model=ServiceAreaOut, status_code=status.HTTP_201_CREATED)
def create_area(
    payload: ServiceAreaIn,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> ServiceAreaOut:
    locality = payload.locality.strip()
    _assert_unique_locality(db, locality)

    area = ServiceArea(
        locality=locality,
        pincode=_clean_pincode(payload.pincode),
        is_active=payload.is_active,
    )
    db.add(area)
    db.commit()
    db.refresh(area)
    return ServiceAreaOut.model_validate(area)


@router.patch("/{area_id}", response_model=ServiceAreaOut)
def update_area(
    area_id: int,
    payload: ServiceAreaUpdate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> ServiceAreaOut:
    area = _get_area(db, area_id)
    changes = payload.model_dump(exclude_unset=True)

    if isinstance(changes.get("locality"), str):
        locality = changes["locality"].strip()
        _assert_unique_locality(db, locality, exclude_id=area.id)
        area.locality = locality

    if isinstance(changes.get("pincode"), str):
        area.pincode = _clean_pincode(changes["pincode"])

    if changes.get("is_active") is not None:
        area.is_active = changes["is_active"]

    db.commit()
    db.refresh(area)
    return ServiceAreaOut.model_validate(area)


@router.delete("/{area_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_area(
    area_id: int,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> Response:
    db.delete(_get_area(db, area_id))
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/validate", response_model=ServiceabilityOut)
def validate_service_area(
    payload: ServiceAreaValidateIn, db: Session = Depends(get_db)
) -> ServiceabilityOut:
    """Public: strict check performed when the customer places an order."""
    area = db.get(ServiceArea, payload.service_area_id)

    if area is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=OUT_OF_AREA_MESSAGE)

    if not area.is_active:
        # Rejected — an order can never be placed for a paused locality.
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=OUT_OF_AREA_MESSAGE)

    return ServiceabilityOut(
        serviceable=True,
        locality=area.locality,
        pincode=area.pincode,
        message=f"We deliver to {area.locality} ({area.pincode}).",
    )
