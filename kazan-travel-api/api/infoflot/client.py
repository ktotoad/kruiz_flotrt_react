"""
Клиент для работы с API Infoflot.

Авторизация: x-api-key (INFOFLOT_TOKEN).
Базовый URL: https://restapi.infoflot.com (или INFOFLOT_BASE_URL).
"""

import os
import requests
from typing import Dict, Any, Optional


class InfoflotNotFoundError(requests.RequestException):
    """
    Исключение при ответе Infoflot 404 (ресурс/объекты не найдены).
    Обрабатывается во view как успешный ответ с пустыми данными.
    """
    def __init__(self, message: str = "Infoflot: resource not found (404)", response=None):
        super().__init__(message)
        self.response = response


# Допустимые значения параметра type для points-in-routes (табы как на главном сайте)
POINTS_IN_ROUTES_TYPE_CHOICES = (
    'riverAsOnMainSite',
    'fromSochiAsOnMainSite',
    'turkishRivieraAsOnMainSite',
    'riverForeignAsOnMainSite',
    'seaAsOnMainSite',
)


class InfoflotClient:
    """
    Клиент для работы с API Infoflot.

    - Авторизация через заголовок x-api-key (INFOFLOT_TOKEN)
    - Базовый URL из INFOFLOT_BASE_URL (по умолчанию https://restapi.infoflot.com)
    """

    DEFAULT_BASE_URL = "https://restapi.infoflot.com"

    def __init__(self, base_url: Optional[str] = None, token: Optional[str] = None):
        """
        Args:
            base_url: Базовый URL API. По умолчанию — INFOFLOT_BASE_URL или DEFAULT_BASE_URL.
            token: API-ключ. По умолчанию — INFOFLOT_TOKEN.
        """
        self.base_url = (
            base_url or os.getenv('INFOFLOT_BASE_URL') or self.DEFAULT_BASE_URL
        ).rstrip('/')
        self.token = token or os.getenv('INFOFLOT_TOKEN')

        if not self.token:
            raise ValueError(
                "Infoflot API token is required. Set INFOFLOT_TOKEN or pass token."
            )

        self.session = requests.Session()
        self._setup_session()

    def _setup_session(self) -> None:
        """Заголовки: x-api-key и Content-Type."""
        self.session.headers.update({
            'x-api-key': self.token,
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        })

    def _get(self, endpoint: str, params: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        GET-запрос к API.

        Args:
            endpoint: Путь к эндпоинту (без ведущего слэша).
            params: Query-параметры.

        Returns:
            Ответ API как словарь.

        Raises:
            requests.RequestException: Ошибка HTTP/сети.
            ValueError: Ответ не JSON.
        """
        endpoint = endpoint.lstrip('/')
        url = f"{self.base_url}/{endpoint}"

        try:
            response = self.session.get(url, params=params, timeout=30)
            response.raise_for_status()
            try:
                return response.json()
            except ValueError as e:
                raise ValueError(
                    f"Infoflot API returned invalid JSON: {e!s}"
                ) from e
        except requests.exceptions.Timeout:
            raise requests.RequestException("Request to Infoflot API timed out")
        except requests.exceptions.ConnectionError:
            raise requests.RequestException("Failed to connect to Infoflot API")
        except requests.exceptions.HTTPError as e:
            if e.response.status_code == 404:
                raise InfoflotNotFoundError(
                    "Infoflot API: resource not found (404)",
                    response=e.response,
                ) from e
            try:
                error_data = e.response.json()
                msg = error_data.get('message', error_data.get('error', e.response.text))
            except ValueError:
                msg = e.response.text
            raise requests.RequestException(
                f"Infoflot API error: {e.response.status_code} - {msg}"
            )

    def get_points_in_routes(self, type: str) -> Dict[str, Any]:
        """
        Список точек на маршрутах для выбранного таба.

        GET https://restapi.infoflot.com/points-in-routes

        Точки встречаются на маршрутах круизов данного таба. Используются
        для выбора города (точки), по которому искать круизы.

        Args:
            type: Тип таба: riverAsOnMainSite, fromSochiAsOnMainSite,
                  turkishRivieraAsOnMainSite, riverForeignAsOnMainSite, seaAsOnMainSite.

        Returns:
            Ответ с полями count (int) и data (array of PointInRoute).
        """
        if type not in POINTS_IN_ROUTES_TYPE_CHOICES:
            raise ValueError(
                f"type must be one of {POINTS_IN_ROUTES_TYPE_CHOICES!r}, got {type!r}"
            )
        return self._get('points-in-routes', params={'type': type})

    def get_cities_departures(self) -> Dict[str, Any]:
        """
        Список городов отправления круизов по России и СНГ.

        GET https://restapi.infoflot.com/cities-departures

        Возвращает только те города, из которых есть отправление в круизах по России и СНГ.

        Returns:
            Ответ с полями count (int) и data (array of City: id, name, name_en).
        """
        return self._get('cities-departures')

    def get_city_departure(self, city_id) -> Dict[str, Any]:
        """
        Информация об одном городе отправления.

        GET https://restapi.infoflot.com/cities-departures/:id
        """
        return self._get(f'cities-departures/{city_id}')

    def get_city(self, city_id) -> Dict[str, Any]:
        """
        Информация об одном городе.

        GET https://restapi.infoflot.com/cities/:id
        """
        return self._get(f'cities/{city_id}')

    def get_cruises(self, params: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Поиск круизов. GET https://restapi.infoflot.com/cruises

        По умолчанию передаётся onlyFreeCabins=1 (только круизы со свободными каютами).
        Параметры передаются как в описании API (limit, page, sort,
        dateStartFrom, dateStartTo, dateEndFrom, dateEndTo,
        lengthMin, lengthMax, startCity, pointsInRoute и др.).

        При 404 от API (ничего не найдено) возвращает пустой результат:
        {"data": [], "pagination": {"records": {"total": 0}}}.
        """
        merged = {"onlyFreeCabins": 1, **(params or {})}
        try:
            return self._get('cruises', params=merged)
        except InfoflotNotFoundError:
            return {
                "data": [],
                "pagination": {"records": {"total": 0}},
            }

    def get_cruise(self, cruise_id) -> Dict[str, Any]:
        """
        Поиск круиза. GET https://restapi.infoflot.com/cruises/:id

        Параметры передаются как в описании API (limit, page, sort,
        dateStartFrom, dateStartTo, dateEndFrom, dateEndTo,
        lengthMin, lengthMax, startCity, pointsInRoute и др.).
        """
        return self._get(f'cruises/{cruise_id}')

    def get_cruise_cabins(self, cruise_id) -> Dict[str, Any]:
        """
        Поиск кают круиза. GET https://restapi.infoflot.com/cruises/:id/cabins

        Параметры передаются как в описании API (limit, page, sort,
        dateStartFrom, dateStartTo, dateEndFrom, dateEndTo,
        lengthMin, lengthMax, startCity, pointsInRoute и др.).
        """
        return self._get(f'cruises/{cruise_id}/cabins')

    def get_ship(self, ship_id) -> Dict[str, Any]:
        """
        Поиск теплохода. GET https://restapi.infoflot.com/ships/:id

        Параметры передаются как в описании API (limit, page, sort,
        dateStartFrom, dateStartTo, dateEndFrom, dateEndTo,
        lengthMin, lengthMax, startCity, pointsInRoute и др.).
        """
        return self._get(f'ships/{ship_id}')

    def get_sea_categories_v2(
        self,
        cruise_id,
        params: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Категории кают круиза (Sea). GET https://restapi.infoflot.com/cruises/SeaCategoriesV2/:id

        Query-параметры: adults (int, по умолчанию 1), children (int, 0),
        childrenAge (int, возраст ребёнка).
        """
        return self._get(
            f'cruises/SeaCategoriesV2/{cruise_id}',
            params=params or {},
        )

    def get_sea_cabins(
        self,
        cruise_id,
        params: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Каюты круиза (Sea). GET https://restapi.infoflot.com/cruises/SeaCabins/:id

        Query-параметры: category_id (код категории), fare_id (id тарифа; в URL
        пробел кодировать как + или %20), adults, children, childrenAge.
        """
        return self._get(
            f'cruises/SeaCabins/{cruise_id}',
            params=params or {},
        )

    def get_cruise_cabins_search(
        self,
        cruise_id,
        params: Optional[Dict[str, Any]] = None,
    ) -> Dict[str, Any]:
        """
        Поиск кают круиза по составу гостей. GET https://restapi.infoflot.com/cruises/:id/cabins/search

        Query-параметры: adult_count, retiree_count, child_place_count,
        child_without_place_count, children_age (через запятую),
        children_age_without_place (через запятую).
        """
        return self._get(
            f'cruises/{cruise_id}/cabins/search',
            params=params or {},
        )