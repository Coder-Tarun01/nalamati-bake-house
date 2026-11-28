"""Catalogue change notifications.

Every mutation bumps a process-wide version counter. `GET /api/catalog/stream` watches that counter
and pushes an SSE event, so any open storefront/admin tab refreshes within a second of a change.

Kept deliberately dependency-free (no Redis/websockets): the API runs as a single uvicorn worker, so
an in-process counter is exact. If the app is ever scaled to several workers, swap this module for a
shared pub/sub (Postgres LISTEN/NOTIFY or Redis) — the router only uses the three helpers below.
"""

import threading
import time

_lock = threading.Lock()
_version = 0
_updated_at = 0.0


def bump_catalog_version() -> int:
    """Called after every committed catalogue change."""
    global _version, _updated_at
    with _lock:
        _version += 1
        _updated_at = time.time()
        return _version


def catalog_version() -> tuple[int, float]:
    with _lock:
        return _version, _updated_at
