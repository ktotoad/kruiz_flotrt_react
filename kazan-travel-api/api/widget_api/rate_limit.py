"""Simple memcached rate limiter: partner key + IP."""

from __future__ import annotations

from django.core.cache import cache

# 30 search / 60 config+dict requests per minute per key+ip
SEARCH_LIMIT = 30
CONFIG_LIMIT = 60
WINDOW_SECONDS = 60


def client_ip(request) -> str:
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR") or ""
    if forwarded:
        return forwarded.split(",")[0].strip()[:64] or "unknown"
    return (request.META.get("REMOTE_ADDR") or "unknown")[:64]


def check_rate_limit(partner_key: str, ip: str, *, bucket: str, limit: int) -> bool:
    """
    Return True if the request is allowed.
    Fail-open if cache is unavailable (memcached ignore_exc).
    """
    key = f"widget:rl:{bucket}:{partner_key}:{ip}"
    try:
        added = cache.add(key, 1, WINDOW_SECONDS)
        if added:
            return True
        count = cache.incr(key)
        return int(count) <= limit
    except Exception:
        return True
