from math import asin, cos, radians, sin, sqrt

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..geocoding import GeocodingError, search_places
from ..models import AdminUser, ServiceArea
from ..schemas import (
    GeocodeResult,
    ServiceAreaIn,
    ServiceAreaOut,
    ServiceAreaUpdate,
    ServiceabilityCheckIn,
    ServiceabilityOut,
)
from ..security import get_current_admin

router = APIRouter(prefix="/api", tags=["service-areas"])

EARTH_RADIUS_KM = 6371.0088


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    delta_lat = radians(lat2 - lat1)
    delta_lon = radians(lon2 - lon1)
    a = (
        sin(delta_lat / 2) ** 2
        + cos(radians(lat1)) * cos(radians(lat2)) * sin(delta_lon / 2) ** 2
    )
    return 2 * EARTH_RADIUS_KM * asin(sqrt(a))


def _get_area(db: Session, area_id: int) -> ServiceArea:
    area = db.get(ServiceArea, area_id)
    if area is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service area not found")
    return area


@router.get("/geocode", response_model=list[GeocodeResult])
def geocode(q: str = Query(min_length=2, max_length=160)) -> list[GeocodeResult]:
    """Address → coordinates, proxied through Nominatim (OpenStreetMap)."""
    try:
        return [GeocodeResult(**place) for place in search_places(q)]
    except GeocodingError as error:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(error))


@router.get("/service-areas", response_model=list[ServiceAreaOut])
def list_service_areas(
    db: Session = Depends(get_db), _: AdminUser = Depends(get_current_admin)
) -> list[ServiceAreaOut]:
    areas = db.scalars(select(ServiceArea).order_by(ServiceArea.name)).all()
    return [ServiceAreaOut.model_validate(area) for area in areas]


@router.post("/service-areas", response_model=ServiceAreaOut, status_code=status.HTTP_201_CREATED)
def create_service_area(
    payload: ServiceAreaIn,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> ServiceAreaOut:
    area = ServiceArea(**payload.model_dump())
    db.add(area)
    db.commit()
    db.refresh(area)
    return ServiceAreaOut.model_validate(area)


@router.put("/service-areas/{area_id}", response_model=ServiceAreaOut)
def update_service_area(
    area_id: int,
    payload: ServiceAreaIn,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> ServiceAreaOut:
    area = _get_area(db, area_id)
    for field, value in payload.model_dump().items():
        setattr(area, field, value)
    db.commit()
    db.refresh(area)
    return ServiceAreaOut.model_validate(area)


@router.patch("/service-areas/{area_id}", response_model=ServiceAreaOut)
def patch_service_area(
    area_id: int,
    payload: ServiceAreaUpdate,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> ServiceAreaOut:
    area = _get_area(db, area_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        if value is not None:
            setattr(area, field, value)
    db.commit()
    db.refresh(area)
    return ServiceAreaOut.model_validate(area)


@router.delete("/service-areas/{area_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_service_area(
    area_id: int,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> Response:
    area = _get_area(db, area_id)
    db.delete(area)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/service-areas/check", response_model=ServiceabilityOut)
def check_serviceability(
    payload: ServiceabilityCheckIn, db: Session = Depends(get_db)
) -> ServiceabilityOut:
    """Public: is this coordinate inside one of the active delivery zones?"""
    areas = db.scalars(select(ServiceArea).where(ServiceArea.is_active.is_(True))).all()
    if not areas:
        return ServiceabilityOut(
            serviceable=False,
            message="Online delivery is not open yet — please contact us on WhatsApp.",
        )

    distance, nearest = min(
        (
            (haversine_km(payload.latitude, payload.longitude, area.latitude, area.longitude), area)
            for area in areas
        ),
        key=lambda pair: pair[0],
    )

    serviceable = distance <= nearest.radius_km
    message = (
        f"Good news — we deliver to this address ({nearest.name}, about {distance:.1f} km away)."
        if serviceable
        else (
            f"Sorry, this address is about {distance:.1f} km from our nearest zone "
            f"({nearest.name}, {nearest.radius_km:g} km radius). "
            "Message us on WhatsApp and we will see what we can arrange."
        )
    )

    return ServiceabilityOut(
        serviceable=serviceable,
        area_name=nearest.name,
        distance_km=round(distance, 1),
        radius_km=nearest.radius_km,
        message=message,
    )
