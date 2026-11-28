"""Customer testimonials — public read + admin CRUD.

No sample reviews ship with the site: the page shows a friendly empty state until the owner adds
genuine reviews from Admin → Testimonials.
"""

import uuid

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..database import get_db
from ..events import bump
from ..models import AdminUser, Testimonial
from ..schemas import TestimonialIn, TestimonialOut
from ..security import get_current_admin

router = APIRouter(prefix="/api/testimonials", tags=["testimonials"])

def _commit(db: Session) -> None:
    """Persists the change and pushes an SSE `testimonials` frame to every open device."""
    db.commit()
    bump("testimonials")


def _get_item(db: Session, item_id: str) -> Testimonial:
    item = db.get(Testimonial, item_id)
    if item is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Testimonial not found")
    return item


@router.get("", response_model=list[TestimonialOut])
def list_testimonials(db: Session = Depends(get_db)) -> list[TestimonialOut]:
    """Public: every published review, newest position first."""
    items = db.scalars(
        select(Testimonial).order_by(Testimonial.position, Testimonial.created_at)
    ).all()
    return [TestimonialOut.model_validate(item) for item in items]


@router.post("", response_model=TestimonialOut, status_code=status.HTTP_201_CREATED)
def create_testimonial(
    payload: TestimonialIn,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> TestimonialOut:
    next_position = (
        db.scalar(select(func.coalesce(func.max(Testimonial.position), -1))) or -1
    ) + 1

    item = Testimonial(
        id=uuid.uuid4().hex,
        customer_name=payload.customer_name.strip(),
        location=payload.location.strip(),
        occasion=payload.occasion.strip(),
        rating=payload.rating,
        review=payload.review.strip(),
        date_label=payload.date_label.strip(),
        is_verified=payload.is_verified,
        position=next_position,
    )
    db.add(item)
    _commit(db)
    db.refresh(item)
    return TestimonialOut.model_validate(item)


@router.put("/{item_id}", response_model=TestimonialOut)
def update_testimonial(
    item_id: str,
    payload: TestimonialIn,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> TestimonialOut:
    item = _get_item(db, item_id)

    item.customer_name = payload.customer_name.strip()
    item.location = payload.location.strip()
    item.occasion = payload.occasion.strip()
    item.rating = payload.rating
    item.review = payload.review.strip()
    item.date_label = payload.date_label.strip()
    item.is_verified = payload.is_verified

    _commit(db)
    db.refresh(item)
    return TestimonialOut.model_validate(item)


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_testimonial(
    item_id: str,
    db: Session = Depends(get_db),
    _: AdminUser = Depends(get_current_admin),
) -> Response:
    db.delete(_get_item(db, item_id))
    _commit(db)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
