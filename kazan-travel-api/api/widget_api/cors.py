"""CORS helpers scoped to a Partner.allowed_origins list."""

from __future__ import annotations

from typing import Iterable, Optional

CORS_ALLOW_HEADERS = "Content-Type, Accept"
CORS_ALLOW_METHODS = "GET, OPTIONS"
CORS_MAX_AGE = "86400"


def normalize_origin(origin: Optional[str]) -> str:
    return (origin or "").strip().rstrip("/")


def origin_allowed(origin: Optional[str], allowed_origins: Iterable) -> bool:
    if not origin:
        return False
    allowed = list(allowed_origins or [])
    if "*" in allowed:
        return True
    needle = normalize_origin(origin)
    for item in allowed:
        if normalize_origin(str(item)) == needle:
            return True
    return False


def apply_cors_headers(response, origin: Optional[str], *, allowed: bool) -> None:
    response["Vary"] = "Origin"
    if allowed and origin:
        response["Access-Control-Allow-Origin"] = origin
        response["Access-Control-Allow-Methods"] = CORS_ALLOW_METHODS
        response["Access-Control-Allow-Headers"] = CORS_ALLOW_HEADERS
        response["Access-Control-Max-Age"] = CORS_MAX_AGE
        response["Access-Control-Allow-Credentials"] = "false"
