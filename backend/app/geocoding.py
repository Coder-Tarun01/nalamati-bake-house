"""Nominatim (OpenStreetMap) geocoding client.

The public Nominatim instance asks for: a descriptive User-Agent, at most one request per
second, and no heavy/bulk usage. We therefore proxy every lookup through the API, cache
results for a day and throttle outgoing calls.
"""

import json
import threading
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, quote
from urllib.request import Request, urlopen

NOMINATIM_SEARCH_URL = "https://nominatim.openstreetmap.org/search"
USER_AGENT = "NalamatiBakeHouse/1.0 (bakery website; contact: nagarajunalamati@gmail.com)"
CACHE_TTL_SECONDS = 24 * 60 * 60
MIN_INTERVAL_SECONDS = 1.1

_cache: dict[str, tuple[float, list[dict]]] = {}
_lock = threading.Lock()
_last_request_at = 0.0


class GeocodingError(RuntimeError):
    """Raised when Nominatim cannot be reached or returns an error."""


def _throttle() -> None:
    global _last_request_at
    wait = MIN_INTERVAL_SECONDS - (time.time() - _last_request_at)
    if wait > 0:
        time.sleep(wait)
    _last_request_at = time.time()


def search_places(query: str, limit: int = 5) -> list[dict]:
    """Returns simplified Nominatim results for a free-text query."""
    cleaned = query.strip()
    if not cleaned:
        return []

    key = cleaned.lower()
    cached = _cache.get(key)
    if cached and time.time() - cached[0] < CACHE_TTL_SECONDS:
        return cached[1]

    params = urlencode(
        {"q": cleaned, "format": "jsonv2", "limit": limit, "addressdetails": 0}
    )
    request = Request(
        f"{NOMINATIM_SEARCH_URL}?{params}",
        headers={"User-Agent": USER_AGENT, "Accept": "application/json"},
    )

    with _lock:
        try:
            _throttle()
            with urlopen(request, timeout=10) as response:
                payload = json.load(response)
        except (HTTPError, URLError, TimeoutError, json.JSONDecodeError) as error:
            raise GeocodingError("The location search service is unavailable right now.") from error

    results = [
        {
            "display_name": item.get("display_name", ""),
            "latitude": float(item["lat"]),
            "longitude": float(item["lon"]),
            "kind": item.get("type"),
        }
        for item in payload
        if item.get("lat") and item.get("lon")
    ]

    _cache[key] = (time.time(), results)
    return results


def maps_search_url(display_name: str) -> str:
    """Handy deep link for the admin panel."""
    return f"https://www.openstreetmap.org/search?query={quote(display_name)}"
