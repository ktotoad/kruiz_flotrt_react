"""Query-param validation for the public widget API (zod analogue)."""

from __future__ import annotations

import re
from datetime import date, datetime, timedelta
from typing import Any, Dict, Optional, Tuple

PARTNER_KEY_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:-]{0,63}$")

MAX_LIMIT = 20
DEFAULT_LIMIT = 8
MAX_OFFSET = 100
NIGHTS_MIN = 1
NIGHTS_MAX = 28
MAX_NIGHTS_SPAN = 10
MAX_DATE_RANGE_DAYS = 21
ADULTS_MIN = 1
ADULTS_MAX = 9

ValidationResult = Tuple[Optional[Dict[str, Any]], Optional[str]]


def _err(message: str) -> ValidationResult:
    return None, message


def parse_partner_key(raw: Optional[str]) -> ValidationResult:
    key = (raw or "").strip()
    if not key:
        return _err("key parameter is required")
    if not PARTNER_KEY_RE.match(key):
        return _err("key is invalid")
    return {"key": key}, None


def _parse_int(raw: Optional[str], name: str, *, minimum: int, maximum: int) -> ValidationResult:
    if raw is None or raw == "":
        return _err(f"{name} parameter is required")
    try:
        value = int(raw)
    except (TypeError, ValueError):
        return _err(f"{name} must be an integer")
    if value < minimum or value > maximum:
        return _err(f"{name} must be between {minimum} and {maximum}")
    return {name: value}, None


def _parse_optional_int(
    raw: Optional[str], name: str, *, minimum: int, maximum: int
) -> ValidationResult:
    if raw is None or raw == "":
        return {name: None}, None
    return _parse_int(raw, name, minimum=minimum, maximum=maximum)


def _parse_date(raw: Optional[str], name: str) -> ValidationResult:
    if not raw:
        return _err(f"{name} parameter is required")
    try:
        value = datetime.strptime(str(raw), "%Y-%m-%d").date()
    except (TypeError, ValueError):
        return _err(f"{name} must be YYYY-MM-DD")
    return {name: value}, None


def parse_search_params(query) -> ValidationResult:
    key_data, err = parse_partner_key(query.get("key"))
    if err:
        return _err(err)

    departure, err = _parse_int(query.get("departureId"), "departureId", minimum=1, maximum=10_000_000)
    if err:
        return _err(err)

    country, err = _parse_int(query.get("countryId"), "countryId", minimum=1, maximum=10_000_000)
    if err:
        return _err(err)

    date_from, err = _parse_date(query.get("dateFrom"), "dateFrom")
    if err:
        return _err(err)
    date_to, err = _parse_date(query.get("dateTo"), "dateTo")
    if err:
        return _err(err)

    df: date = date_from["dateFrom"]
    dt: date = date_to["dateTo"]
    if dt < df:
        return _err("dateTo must be on or after dateFrom")
    if (dt - df).days + 1 > MAX_DATE_RANGE_DAYS:
        return _err(f"date range must be at most {MAX_DATE_RANGE_DAYS} days")

    nights_from, err = _parse_int(
        query.get("nightsFrom"), "nightsFrom", minimum=NIGHTS_MIN, maximum=NIGHTS_MAX
    )
    if err:
        return _err(err)
    nights_to, err = _parse_int(
        query.get("nightsTo"), "nightsTo", minimum=NIGHTS_MIN, maximum=NIGHTS_MAX
    )
    if err:
        return _err(err)
    if nights_to["nightsTo"] < nights_from["nightsFrom"]:
        return _err("nightsTo must be greater than or equal to nightsFrom")
    if nights_to["nightsTo"] - nights_from["nightsFrom"] > MAX_NIGHTS_SPAN:
        return _err(f"nights span must be at most {MAX_NIGHTS_SPAN}")

    adults, err = _parse_int(query.get("adults"), "adults", minimum=ADULTS_MIN, maximum=ADULTS_MAX)
    if err:
        return _err(err)

    price_to, err = _parse_optional_int(
        query.get("priceTo"), "priceTo", minimum=0, maximum=10_000_000
    )
    if err:
        return _err(err)

    limit_raw = query.get("limit")
    if limit_raw in (None, ""):
        limit = DEFAULT_LIMIT
    else:
        parsed, err = _parse_int(limit_raw, "limit", minimum=1, maximum=MAX_LIMIT)
        if err:
            return _err(err)
        limit = parsed["limit"]

    offset_raw = query.get("offset")
    if offset_raw in (None, ""):
        offset = 0
    else:
        parsed, err = _parse_int(offset_raw, "offset", minimum=0, maximum=MAX_OFFSET)
        if err:
            return _err(err)
        offset = parsed["offset"]

    search_id_raw = query.get("searchId")
    search_id = None
    if search_id_raw not in (None, ""):
        parsed, err = _parse_int(search_id_raw, "searchId", minimum=1, maximum=2_147_483_647)
        if err:
            return _err(err)
        search_id = parsed["searchId"]

    lang = (query.get("lang") or "ru").strip().lower()
    if lang not in ("ru", "en"):
        return _err("lang must be ru or en")

    return {
        **key_data,
        **departure,
        **country,
        "dateFrom": df.isoformat(),
        "dateTo": dt.isoformat(),
        **nights_from,
        **nights_to,
        **adults,
        **price_to,
        "limit": limit,
        "offset": offset,
        "searchId": search_id,
        "lang": lang,
        "currency": "RUB",
    }, None


def parse_config_params(query) -> ValidationResult:
    key_data, err = parse_partner_key(query.get("key"))
    if err:
        return _err(err)
    lang = (query.get("lang") or "ru").strip().lower()
    if lang not in ("ru", "en"):
        return _err("lang must be ru or en")
    return {**key_data, "lang": lang}, None


def parse_departures_params(query) -> ValidationResult:
    return parse_config_params(query)


def parse_countries_params(query) -> ValidationResult:
    key_data, err = parse_config_params(query)
    if err:
        return _err(err)
    departure, err = _parse_int(
        query.get("departureId"), "departureId", minimum=1, maximum=10_000_000
    )
    if err:
        return _err(err)
    return {**key_data, **departure}, None


def default_search_dates() -> Tuple[str, str]:
    """Sensible window starting a week from today (Tourvisor needs future dates)."""
    start = date.today() + timedelta(days=14)
    end = start + timedelta(days=7)
    return start.isoformat(), end.isoformat()
