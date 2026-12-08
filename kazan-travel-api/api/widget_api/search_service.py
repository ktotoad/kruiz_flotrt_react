"""
Facade over Tourvisor search for the public widget.

Existing /api/tourvisor/* endpoints are not modified; this module only
calls TourvisorClient the same way the site does, then maps a safe subset
of fields for the embeddable UI.
"""

from __future__ import annotations

import time
from typing import Any, Dict, List, Optional
from urllib.parse import urlencode, urlparse

from django.conf import settings

from tourvisor_api.client import TourvisorClient, TourvisorNotFoundError

SEARCH_POLL_ATTEMPTS = 6
SEARCH_POLL_INTERVAL_SEC = 1.0
SEARCH_MIN_HOTELS = 2
TOURVISOR_FETCH_LIMIT = 25


def site_base_url() -> str:
    return (getattr(settings, "SITE_URL", None) or "https://kuda.ru").rstrip("/")


def safe_http_url(url: Any) -> Optional[str]:
    if not url or not isinstance(url, str):
        return None
    value = url.strip()
    parsed = urlparse(value)
    if parsed.scheme not in ("http", "https"):
        return None
    if not parsed.netloc:
        return None
    return value


def extract_search_id(payload: Any) -> Optional[int]:
    if isinstance(payload, dict):
        raw = payload.get("searchId") or payload.get("id") or payload.get("search_id")
        try:
            return int(raw)
        except (TypeError, ValueError):
            return None
    return None


def extract_list(payload: Any, keys: tuple) -> list:
    if payload is None:
        return []
    if isinstance(payload, list):
        return payload
    if isinstance(payload, dict):
        for key in keys:
            value = payload.get(key)
            if isinstance(value, list):
                return value
    return []


def normalize_named_list(payload: Any, id_keys: tuple, name_keys: tuple) -> List[Dict[str, Any]]:
    items = extract_list(payload, ("data", "items", "list", "departures", "countries"))
    out: List[Dict[str, Any]] = []
    seen = set()
    for item in items:
        if not isinstance(item, dict):
            continue
        raw_id = None
        for key in id_keys:
            if item.get(key) is not None:
                raw_id = item.get(key)
                break
        raw_name = None
        for key in name_keys:
            if item.get(key):
                raw_name = item.get(key)
                break
        try:
            item_id = int(raw_id)
        except (TypeError, ValueError):
            continue
        name = str(raw_name or "").strip()
        if not name or item_id in seen:
            continue
        seen.add(item_id)
        out.append({"id": item_id, "name": name})
    return out


def _is_search_finished(status: Any) -> bool:
    if not isinstance(status, dict):
        return False
    progress = status.get("progress")
    try:
        if int(progress) >= 100:
            return True
    except (TypeError, ValueError):
        pass
    flag = str(status.get("status") or "").lower()
    return flag in ("finished", "done", "complete", "completed")


def build_tour_url(tour_id: int, partner_key: str) -> str:
    query = urlencode(
        {
            "utm_source": "widget",
            "utm_medium": partner_key,
            "utm_campaign": "search",
            "ref": partner_key,
        }
    )
    return f"{site_base_url()}/tours/{int(tour_id)}?{query}"


def map_hotels_to_items(hotels: list, partner_key: str, *, offset: int, limit: int) -> List[dict]:
    items: List[dict] = []
    for hotel in hotels:
        if not isinstance(hotel, dict):
            continue
        tours = hotel.get("tours") if isinstance(hotel.get("tours"), list) else []
        cheapest = None
        for tour in tours:
            if not isinstance(tour, dict):
                continue
            try:
                price = float(tour.get("price"))
            except (TypeError, ValueError):
                continue
            if cheapest is None or price < cheapest[0]:
                cheapest = (price, tour)
        if cheapest is None:
            try:
                hotel_price = float(hotel.get("price"))
            except (TypeError, ValueError):
                continue
            cheapest = (hotel_price, {})

        price, tour = cheapest
        try:
            tour_id = int(tour.get("id") or hotel.get("id") or hotel.get("hotelId"))
        except (TypeError, ValueError):
            continue

        region = ""
        region_obj = hotel.get("region") if isinstance(hotel.get("region"), dict) else {}
        sub = hotel.get("subRegion") if isinstance(hotel.get("subRegion"), dict) else {}
        parts = [sub.get("name"), region_obj.get("name")]
        region = ", ".join(str(p) for p in parts if p)

        nights_raw = tour.get("nights")
        try:
            nights = int(nights_raw) if nights_raw is not None else None
        except (TypeError, ValueError):
            nights = None

        currency = str(tour.get("currency") or hotel.get("currency") or "RUB").upper()
        photo = safe_http_url(hotel.get("picturelink") or hotel.get("pictureLink"))

        items.append(
            {
                "id": tour_id,
                "hotelId": hotel.get("id") or hotel.get("hotelId"),
                "title": str(hotel.get("name") or "Tour"),
                "destination": region,
                "nights": nights,
                "price": int(round(price)) if price == price else None,
                "currency": currency,
                "photo": photo,
                "date": tour.get("date") or None,
                "url": build_tour_url(tour_id, partner_key),
            }
        )

    return items[offset : offset + limit]


def fetch_departures() -> List[dict]:
    client = TourvisorClient()
    data = client.get_departures()
    return normalize_named_list(
        data,
        id_keys=("id", "departureId", "value"),
        name_keys=("name", "label", "title"),
    )


def fetch_countries(departure_id: int) -> List[dict]:
    client = TourvisorClient()
    data = client.get_countries(departure_id=departure_id)
    return normalize_named_list(
        data,
        id_keys=("id", "countryId", "value"),
        name_keys=("name", "label", "title"),
    )


def run_widget_search(params: dict, partner_key: str) -> dict:
    client = TourvisorClient()
    search_id = params.get("searchId")

    if not search_id:
        started = client.search_tours(
            departure_id=params["departureId"],
            country_id=params["countryId"],
            date_from=params["dateFrom"],
            date_to=params["dateTo"],
            nights_from=params["nightsFrom"],
            nights_to=params["nightsTo"],
            adults=params["adults"],
            currency=params["currency"],
            only_charter=False,
            price_to=params.get("priceTo"),
        )
        search_id = extract_search_id(started)
        if not search_id:
            return {
                "items": [],
                "total": 0,
                "status": "error",
                "searchId": None,
                "message": "Search did not start",
            }

    hotels: list = []
    status_payload: dict = {}
    finished = False
    for attempt in range(SEARCH_POLL_ATTEMPTS):
        try:
            status_payload = client.get_search_status(search_id=search_id) or {}
        except TourvisorNotFoundError:
            status_payload = {}
        try:
            raw_results = client.get_search_results(
                search_id=search_id, limit=TOURVISOR_FETCH_LIMIT
            )
        except TourvisorNotFoundError:
            raw_results = []
        hotels = extract_list(raw_results, ("data", "hotels", "items", "results"))
        finished = _is_search_finished(status_payload)
        if finished or len(hotels) >= SEARCH_MIN_HOTELS:
            break
        if attempt < SEARCH_POLL_ATTEMPTS - 1:
            time.sleep(SEARCH_POLL_INTERVAL_SEC)

    items = map_hotels_to_items(
        hotels, partner_key, offset=params["offset"], limit=params["limit"]
    )
    return {
        "items": items,
        "total": len(hotels),
        "status": "complete" if finished else "partial",
        "searchId": search_id,
        "hasMore": params["offset"] + len(items) < len(hotels),
    }
