"""Live content notifications.

Every mutation bumps a process-wide version counter for its topic. `GET /api/catalog/stream` watches
those counters and pushes SSE frames (`catalogue`, `gallery`, `testimonials`), so any open
storefront/admin tab refreshes within a second of a change — on every device, without a reload.

Kept deliberately dependency-free (no Redis/websockets): the API runs as a single uvicorn worker, so
in-process counters are exact. If the app is ever scaled to several workers, swap this module for a
shared pub/sub (Postgres LISTEN/NOTIFY or Redis) — the routers only use the helpers below.
"""

import threading
import time

TOPICS = ("catalogue", "gallery", "testimonials")

_lock = threading.Lock()
_versions: dict[str, int] = {topic: 0 for topic in TOPICS}
_updated_at: dict[str, float] = {topic: 0.0 for topic in TOPICS}


def bump(topic: str) -> int:
    """Called after every committed change for `topic` (see `TOPICS`)."""
    with _lock:
        _versions[topic] = _versions.get(topic, 0) + 1
        _updated_at[topic] = time.time()
        return _versions[topic]


def versions() -> dict[str, tuple[int, float]]:
    """Snapshot of `{topic: (version, updatedAt)}` for the SSE stream."""
    with _lock:
        return {topic: (_versions[topic], _updated_at[topic]) for topic in TOPICS}


# Catalogue-specific helpers, kept for the existing catalogue router.
def bump_catalog_version() -> int:
    return bump("catalogue")


def catalog_version() -> tuple[int, float]:
    with _lock:
        return _versions["catalogue"], _updated_at["catalogue"]
