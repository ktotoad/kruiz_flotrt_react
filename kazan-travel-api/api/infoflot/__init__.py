"""
Приложение для интеграции с API Infoflot.

Настраивается через переменные окружения:
- INFOFLOT_TOKEN — API-ключ (x-api-key)
- INFOFLOT_BASE_URL — базовый URL (по умолчанию https://restapi.infoflot.com)
"""

from .client import InfoflotClient, POINTS_IN_ROUTES_TYPE_CHOICES

__all__ = ['InfoflotClient', 'POINTS_IN_ROUTES_TYPE_CHOICES']
