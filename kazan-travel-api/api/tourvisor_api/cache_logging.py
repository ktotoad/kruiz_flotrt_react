"""
Логирование попаданий/промахов кэша для отдельных эндпоинтов.

Решение построено поверх стандартного Django CacheMiddleware, поэтому:
- HIT: ответ отдан из Django cache, view не выполнялась
- MISS: кэша не было, view выполнилась (и ответ будет закэширован стандартным механизмом)
"""

from __future__ import annotations

import logging
from typing import Optional

from django.middleware.cache import CacheMiddleware
from django.utils.decorators import decorator_from_middleware_with_args


logger = logging.getLogger("tourvisor_api.cache")


class LoggingCacheMiddleware(CacheMiddleware):
    """
    CacheMiddleware с логированием HIT/MISS.

    Используется только через декоратор (см. cache_page_with_logging).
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

        # Логируем только потенциально кэшируемые методы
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
    """
    Аналог django.views.decorators.cache.cache_page, но с логированием HIT/MISS.
    """

    return decorator_from_middleware_with_args(LoggingCacheMiddleware)(
        page_timeout=timeout,
        cache_alias=cache_alias,
        key_prefix=key_prefix,
        log_name=log_name,
    )

