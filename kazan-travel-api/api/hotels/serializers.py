"""
Сериализаторы приложения hotels.
"""
from rest_framework import serializers

# Значения по умолчанию, если в запросе данных нет
DEFAULT_CITY_ID = 1
DEFAULT_MAX_PERSONS = '1'
DEFAULT_START_DATE = '06.03.2026'
DEFAULT_FINISH_DATE = '20.03.2026'
DEFAULT_LIMIT = 20
MAX_LIMIT = 100


class AvailableHotelsRequestSerializer(serializers.Serializer):
    """
    Входные данные для запроса доступных отелей (company_id статичный 28425, WsAuth из env).
    При отсутствии полей подставляются значения по умолчанию.
    """

    city_id = serializers.IntegerField(required=False, min_value=1, default=DEFAULT_CITY_ID)
    start_date = serializers.CharField(required=False, allow_blank=True, default=DEFAULT_START_DATE)
    finish_date = serializers.CharField(required=False, allow_blank=True, default=DEFAULT_FINISH_DATE)
    max_persons = serializers.CharField(required=False, allow_blank=True, default=DEFAULT_MAX_PERSONS)
    limit = serializers.IntegerField(required=False, min_value=1, max_value=MAX_LIMIT, default=DEFAULT_LIMIT)

    def validate_max_persons(self, value: str) -> str:
        if not value or not value.strip():
            return DEFAULT_MAX_PERSONS
        return value.strip()

    def validate_start_date(self, value: str) -> str:
        if not value or not value.strip():
            return DEFAULT_START_DATE
        return value.strip()

    def validate_finish_date(self, value: str) -> str:
        if not value or not value.strip():
            return DEFAULT_FINISH_DATE
        return value.strip()
