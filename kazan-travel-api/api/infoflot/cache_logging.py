"""
Логирование попаданий/промахов кэша для эндпоинтов Infoflot API.

По аналогии с tourvisor_api: HIT — ответ из Django cache, MISS — view выполнилась.
"""

from __future__ import annotations

import logging
from typing import Optional

from django.middleware.cache import CacheMiddleware
from django.utils.decorators import decorator_from_middleware_with_args


logger = logging.getLogger("infoflot.cache")


class LoggingCacheMiddleware(CacheMiddleware):
    """
    CacheMiddleware с логированием HIT/MISS.
    """

    def __init__(
        self,
        get_response=None,
        *,
        log_name: Optional[str] = None,
        **kwargs,
    ):
        self.log_name = log_name or "unknown"
        super().__init__(get_response, **kwargs)

    def process_request(self, request):
        response = super().process_request(request)
        if request.method in ("GET", "HEAD"):
            path = request.get_full_path()
            if response is None:
                logger.info("MISS %s %s", self.log_name, path)
            else:
                logger.info("HIT %s %s", self.log_name, path)
        return response


def cache_page_with_logging(
    timeout: int,
    *,
    cache_alias: Optional[str] = None,
    key_prefix: Optional[str] = None,
    log_name: Optional[str] = None,
):
    """Декоратор кэширования страницы с логированием HIT/MISS."""
    return decorator_from_middleware_with_args(LoggingCacheMiddleware)(
        page_timeout=timeout,
        cache_alias=cache_alias,
        key_prefix=key_prefix,
        log_name=log_name,
    )
