"""One-off, idempotent import of the 49 missing service areas.

Rules:
  * exact (case/punctuation-insensitive) matches are skipped,
  * spelling variants / names contained in an existing locality are skipped and reported,
  * blank pincodes are stored as '' because `service_areas.pincode` is NOT NULL,
  * nothing existing is updated or deleted.
"""

import difflib
import re

from sqlalchemy import select

from app.database import SessionLocal
from app.models import ServiceArea

ROWS = [
    ("Adavipudi", ""),
    ("Aminabada", ""),
    ("Anuru", "533437"),
    ("Atchutapuratrayam", ""),
    ("Boyanapudi", ""),
    ("Chollangi", ""),
    ("G. Ragampeta", ""),
    ("Ganganapalle", "516421"),
    ("Goddatipalem", ""),
    ("Gokulam", "523224"),
    ("Gonchala", ""),
    ("Gorsa", "533450"),
    ("Govindarajupalem", ""),
    ("Gurajanapalli", ""),
    ("Jagannickpur", "533002"),
    ("Jaggammagaripeta Rural", ""),
    ("Kapavaram", "533342"),
    ("Komaragiri", "533450"),
    ("Koppavaram", "533346"),
    ("Korupalli", ""),
    ("Kovvada", "531219"),
    ("Kutukudumilli", ""),
    ("Mamilladoddi", ""),
    ("Maruti Nagar", "516001"),
    ("Navara", "533450"),
    ("Pandravada", ""),
    ("Patharlagadda", ""),
    ("Peddapuram", "533437"),
    ("Penumarti", ""),
    ("Pepakayalapalem", ""),
    ("Pithapuram", ""),
    ("Postal Colony", "517503"),
    ("Ragam Peta", "533437"),
    ("Ramanayapeta", "533005"),
    ("Rameswaram", "533251"),
    ("S.Annavaram", "533401"),
    ("Samarlakota", "533440"),
    ("Somavaram", "533435"),
    ("Srinagar", "533005"),
    ("Subbampeta", "507133"),
    ("Surampalem", "533437"),
    ("Thimmapuram", "533406"),
    ("Tuni", ""),
    ("Unduru", "533434"),
    ("Uppalanka", ""),
    ("Valluru", "535218"),
    ("Vemulawada", "505302"),
    ("Venkata Krishnarayapuram", ""),
    ("Z. Bhavaaram", ""),
]


def norm(text: str) -> str:
    return re.sub(r"[^a-z0-9]", "", text.lower())


def main() -> None:
    db = SessionLocal()
    try:
        existing = db.scalars(select(ServiceArea).order_by(ServiceArea.id)).all()
        # Variant checks compare ONLY against the rows that existed before this import, so the
        # source list can never block itself (e.g. "G. Ragampeta" vs "Ragam Peta").
        original = list(existing)
        by_norm = {norm(area.locality): area for area in existing}
        before = len(existing)

        inserted: list[tuple[int, str, str]] = []
        skipped: list[tuple[str, str, str]] = []

        for locality, pincode in ROWS:
            key = norm(locality)
            reason: str | None = None

            hit = by_norm.get(key)
            if hit is not None:
                reason = (
                    f"duplicate of #{hit.id} {hit.locality!r} "
                    f"({hit.pincode or 'no PIN'})"
                )
            else:
                for area in original:
                    other = norm(area.locality)
                    if len(key) < 6 or len(other) < 6:
                        continue
                    shorter, longer = sorted((key, other), key=len)
                    if len(longer) - len(shorter) >= 5 and shorter in longer:
                        reason = (
                            f"variant of #{area.id} {area.locality!r} ({area.pincode})"
                            " -> one name contains the other"
                        )
                        break
                    ratio = difflib.SequenceMatcher(None, key, other).ratio()
                    if ratio >= 0.9:
                        reason = (
                            f"spelling variant of #{area.id} {area.locality!r} "
                            f"({area.pincode}), similarity {ratio:.2f}"
                        )
                        break

            if reason:
                skipped.append((locality, pincode or "(no PIN)", reason))
                continue

            area = ServiceArea(locality=locality, pincode=pincode, is_active=True)
            db.add(area)
            db.flush()
            inserted.append((area.id, locality, pincode or "(no PIN)"))
            by_norm[norm(locality)] = area

        db.commit()

        # Near-duplicates that were kept (both rows are genuinely in the source list).
        flagged: list[str] = []
        names = [row[1] for row in inserted]
        for index, first in enumerate(names):
            for second in names[index + 1 :]:
                a, b = norm(first), norm(second)
                if not a or not b:
                    continue
                ratio = difflib.SequenceMatcher(None, a, b).ratio()
                if ratio >= 0.9 or (len(a) >= 6 and (a in b or b in a)):
                    flagged.append(f"{first} <-> {second} (similarity {ratio:.2f})")

        print(f"SOURCE ROWS: {len(ROWS)}")
        print(f"INSERTED:    {len(inserted)}")
        print(f"SKIPPED:     {len(skipped)}")
        print(f"TABLE BEFORE: {before} rows")
        print()
        print("--- INSERTED (id | locality | pincode) ---")
        for area_id, locality, pincode in inserted:
            print(f"{area_id:>4} | {locality:<32} | {pincode}")
        print()
        print("--- SKIPPED ---")
        for locality, pincode, reason in skipped:
            print(f"{locality} ({pincode}) -> {reason}")
        print()
        print("--- KEPT BUT WORTH A LOOK (possible near-duplicates inside the source list) ---")
        for line in flagged or ["none"]:
            print(line)
    finally:
        db.close()


main()
