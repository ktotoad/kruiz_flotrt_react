"""
Клиент для работы с внешним API сервиса Tourvisor.

Предоставляет базовую функциональность для выполнения GET запросов
с авторизацией через Bearer token.
"""

import os
import requests
from typing import Dict, Any, Optional
from django.conf import settings


class TourvisorNotFoundError(requests.RequestException):
    """
    Исключение при ответе Tourvisor 404 (объекты не найдены).
    Обрабатывается во view как успешный ответ с пустыми данными.
    """
    def __init__(self, message: str = "Tourvisor: objects not found (404)", response=None):
        super().__init__(message)
        self.response = response


class TourvisorClient:
    """
    Клиент для работы с API Tourvisor.
    
    Обеспечивает:
    - Авторизацию через Bearer token
    - Базовый метод GET для всех запросов
    - Обработку ошибок
    """
    
    # Базовый URL API Tourvisor
    BASE_URL = "https://api.tourvisor.ru/search/api/v1/"
    
    def __init__(self, token: Optional[str] = None):
        """
        Инициализация клиента.
        
        Args:
            token: Bearer token для авторизации. 
                   Если не указан, берется из переменной окружения TOURVISOR_TOKEN.
        """
        self.token = os.getenv('TOURVISOR_TOKEN')
        if not self.token:
            raise ValueError(
                "Tourvisor token is required. "
                "Provide it as parameter or set TOURVISOR_TOKEN environment variable."
            )
        
        self.session = requests.Session()
        self._setup_session()
    
    def _setup_session(self):
        """
        Настройка сессии с заголовками авторизации.
        """
        self.session.headers.update({
            'Authorization': f'Bearer {self.token}',
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        })
    
    def _get(self, endpoint: str, params: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Общий метод для выполнения GET запросов к API.
        
        Args:
            endpoint: Путь к эндпоинту (без BASE_URL).
                     Например: '/api/v1/tours' или 'api/v1/tours'
            params: Словарь с параметрами запроса (query parameters).
        
        Returns:
            Словарь с данными ответа от API.
        
        Raises:
            requests.RequestException: При ошибках HTTP запроса.
            ValueError: При некорректном ответе от API.
        """
        # Убираем ведущий слэш, если есть
        endpoint = endpoint.lstrip('/')
        
        # Формируем полный URL
        url = f"{self.BASE_URL.rstrip('/')}/{endpoint}"
        
        try:
            response = self.session.get(url, params=params, timeout=30)
            
            # Проверяем статус ответа
            response.raise_for_status()
            
            # Пытаемся распарсить JSON
            try:
                return response.json()
            except ValueError as e:
                # Ответ не JSON (обрезка, кодировка, не-JSON) — не возвращаем обёртку,
                # иначе view отдаст 200 с {"data": "...", "status_code": 200}.
                raise ValueError(
                    f"Tourvisor API returned invalid JSON (response may be truncated or corrupted): {e!s}"
                ) from e
                
        except requests.exceptions.Timeout:
            raise requests.RequestException("Request to Tourvisor API timed out")
        except requests.exceptions.ConnectionError:
            raise requests.RequestException("Failed to connect to Tourvisor API")
        except requests.exceptions.HTTPError as e:
            if e.response.status_code == 404:
                raise TourvisorNotFoundError(
                    "Tourvisor API returned 404 (no objects found)",
                    response=e.response,
                ) from e
            # Пытаемся получить детали ошибки из ответа
            try:
                error_data = e.response.json()
                raise requests.RequestException(
                    f"Tourvisor API error: {error_data.get('message', e.response.text)}"
                )
            except ValueError:
                raise requests.RequestException(
                    f"Tourvisor API error: {e.response.status_code} - {e.response.text}"
                )
    
    def get(self, endpoint: str, params: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Публичный метод для выполнения GET запросов.
        
        Используется в конкретных методах API.
        
        Args:
            endpoint: Путь к эндпоинту.
            params: Параметры запроса.
        
        Returns:
            Ответ от API в виде словаря.
        """
        return self._get(endpoint, params)
    
    def get_departures(self) -> Dict[str, Any]:
        """
        Получить список городов вылета.
        
        Returns:
            Словарь с данными о городах вылета.
        
        Example:
            >>> client = TourvisorClient()
            >>> departures = client.get_departures()
        """
        return self._get('departures')
    
    def get_countries(self, departure_id: int) -> Dict[str, Any]:
        """
        Получить список стран для указанного города вылета.
        
        Args:
            departure_id: ID города вылета (departureId).
        
        Returns:
            Словарь с данными о странах.
        
        Example:
            >>> client = TourvisorClient()
            >>> countries = client.get_countries(departure_id=1)
        """
        params = {'departureId': departure_id}
        return self._get('countries', params=params)
    
    def get_currencies(self) -> Dict[str, Any]:
        """
        Получить список валют.
        
        Returns:
            Словарь с данными о валютах.
        
        Example:
            >>> client = TourvisorClient()
            >>> currencies = client.get_currencies()
        """
        return self._get('currencies')
    
    def get_hotel_group_services(self, country_id: int) -> Dict[str, Any]:
        """
        Получить список услуг отеля для указанной страны.
        
        Args:
            country_id: ID страны (countryId).
        
        Returns:
            Словарь с данными об услугах отеля.
        
        Example:
            >>> client = TourvisorClient()
            >>> services = client.get_hotel_group_services(country_id=1)
        """
        params = {'countryId': country_id}
        return self._get('hotel-group-services', params=params)
    
    def get_hotel_types(self, country_id: int) -> Dict[str, Any]:
        """
        Получить список типов отелей для указанной страны.
        
        Args:
            country_id: ID страны (countryId).
        
        Returns:
            Словарь с данными о типах отелей.
        
        Example:
            >>> client = TourvisorClient()
            >>> hotel_types = client.get_hotel_types(country_id=1)
        """
        params = {'countryId': country_id}
        return self._get('hotel-types', params=params)
    
    def get_meals(self) -> Dict[str, Any]:
        """
        Получить список типов питания.
        
        Returns:
            Словарь с данными о типах питания.
        
        Example:
            >>> client = TourvisorClient()
            >>> meals = client.get_meals()
        """
        return self._get('meals')
    
    def get_operators(self, departure_id: int, country_id: int) -> Dict[str, Any]:
        """
        Получить список туроператоров для указанного города вылета и страны.
        
        Args:
            departure_id: ID города вылета (departureId).
            country_id: ID страны (countryId).
        
        Returns:
            Словарь с данными о туроператорах.
        
        Example:
            >>> client = TourvisorClient()
            >>> operators = client.get_operators(departure_id=1, country_id=2)
        """
        params = {
            'departureId': departure_id,
            'countryId': country_id
        }
        return self._get('operators', params=params)
    
    def get_regions(self, country_id: int) -> Dict[str, Any]:
        """
        Получить список курортов для указанной страны.
        
        Args:
            country_id: ID страны (countryId).
        
        Returns:
            Словарь с данными о курортах.
        
        Example:
            >>> client = TourvisorClient()
            >>> regions = client.get_regions(country_id=1)
        """
        params = {'countryId': country_id}
        return self._get('regions', params=params)

    def get_hotels(
        self,
        country_id: int,
        *,
        region_id: Optional[int] = None,
        category: Optional[int] = None,
        types: Optional[list] = None,
        rating: Optional[float] = None,
        page: int = 1,
        limit: int = 20,
    ) -> Dict[str, Any]:
        """
        Получить список отелей (поиск/фильтрация).

        API: GET /search/api/v1/hotels

        Args:
            country_id: Идентификатор страны (countryId) (обязательно)
            region_id: Идентификатор курорта (regionId) (опционально)
            category: Категория (от и выше) (опционально)
            types: Список типов отелей (types) (опционально)
            rating: Рейтинг (от и выше) (опционально)
            page: Страница (по умолчанию 1)
            limit: Количество элементов на странице (по умолчанию 20)

        Returns:
            Словарь с данными отелей.
        """
        params: Dict[str, Any] = {
            'countryId': country_id,
            'page': page,
            'limit': limit,
        }

        if region_id is not None:
            params['regionId'] = region_id
        if category is not None:
            params['category'] = category
        if types is not None:
            params['types'] = types
        if rating is not None:
            params['rating'] = rating

        return self._get('hotels', params=params)

    def get_hotel_details(self, hotel_id: int) -> Dict[str, Any]:
        """
        Получить детальную информацию по отелю (включая фотографии).

        API: GET /search/api/v1/hotels/{hotelId}

        Args:
            hotel_id: Идентификатор отеля

        Returns:
            Ответ Tourvisor API (обычно объект/массив с полем images).
        """
        return self._get(f'hotels/{hotel_id}')
    
    def search_tours(self, 
                     departure_id: int,
                     country_id: int,
                     date_from: str,
                     date_to: str,
                     nights_from: int,
                     nights_to: int,
                     adults: int,
                     currency: str,
                     only_charter: bool = False,
                     childs: Optional[list] = None,
                     meal: Optional[int] = None,
                     hotel_category: Optional[int] = None,
                     hotel_types: Optional[list] = None,
                     hotel_ids: Optional[list] = None,
                     hotel_services: Optional[list] = None,
                     hotel_rating: Optional[int] = None,
                     arrival_id: Optional[int] = None,
                     region_ids: Optional[list] = None,
                     subregion_ids: Optional[list] = None,
                     operator_ids: Optional[list] = None,
                     price_from: Optional[int] = None,
                     price_to: Optional[int] = None) -> Dict[str, Any]:
        """
        Начать поиск туров.
        
        Args:
            departure_id: ID города вылета (обязательно)
            country_id: ID страны (обязательно)
            date_from: Дата вылета начальная в формате YYYY-MM-DD (обязательно)
            date_to: Дата вылета конечная в формате YYYY-MM-DD (обязательно)
            nights_from: Количество ночей от (обязательно)
            nights_to: Количество ночей до (обязательно)
            adults: Количество взрослых (обязательно)
            currency: ISO-код валюты (обязательно)
            only_charter: Признак получения результатов только для чартерных перелётов (по умолчанию False)
            childs: Список возрастов детей (опционально)
            meal: Минимальный тип питания (опционально)
            hotel_category: Минимальная категория отеля (опционально)
            hotel_types: Список типов отеля (опционально)
            hotel_ids: Список идентификаторов отелей (опционально)
            hotel_services: Список услуг в отеле (опционально)
            hotel_rating: Рейтинг отеля: 0 - любой, 2 - 3.0+, 3 - 3.5+, 4 - 4.0+, 5 - 4.5+ (опционально)
            arrival_id: ID города прилёта (опционально)
            region_ids: Список идентификаторов курортов (опционально)
            subregion_ids: Список идентификаторов субкурортов (опционально)
            operator_ids: Список идентификаторов туроператоров (опционально)
            price_from: Цена от (опционально)
            price_to: Цена до (опционально)
        
        Returns:
            Словарь с searchId для получения результатов поиска.
        
        Example:
            >>> client = TourvisorClient()
            >>> result = client.search_tours(
            ...     departure_id=1,
            ...     country_id=2,
            ...     date_from='2024-06-01',
            ...     date_to='2024-06-30',
            ...     nights_from=7,
            ...     nights_to=14,
            ...     adults=2,
            ...     currency='RUB'
            ... )
        """
        params = {
            'departureId': departure_id,
            'countryId': country_id,
            'dateFrom': date_from,
            'dateTo': date_to,
            'nightsFrom': nights_from,
            'nightsTo': nights_to,
            'adults': adults,
            'currency': currency,
            'onlyCharter': str(only_charter).lower(),
        }
        
        # Добавляем опциональные параметры
        if childs is not None:
            params['childs'] = childs
        if meal is not None:
            params['meal'] = meal
        if hotel_category is not None:
            params['hotelCategory'] = hotel_category
        if hotel_types is not None:
            params['hotelTypes'] = hotel_types
        if hotel_ids is not None:
            params['hotelIds'] = hotel_ids
        if hotel_services is not None:
            params['hotelServices'] = hotel_services
        if hotel_rating is not None:
            params['hotelRating'] = hotel_rating
        if arrival_id is not None:
            params['arrivalId'] = arrival_id
        if region_ids is not None:
            params['regionIds'] = region_ids
        if subregion_ids is not None:
            params['subregionIds'] = subregion_ids
        if operator_ids is not None:
            params['operatorIds'] = operator_ids
        if price_from is not None:
            params['priceFrom'] = price_from
        if price_to is not None:
            params['priceTo'] = price_to
        
        return self._get('tours/search', params=params)
    
    def get_search_results(self, search_id: int, limit: int = 25) -> Dict[str, Any]:
        """
        Получить результаты поиска туров по searchId.
        При 404 от Tourvisor (объекты не найдены) возвращает пустой список.
        
        Args:
            search_id: Идентификатор поискового запроса (обязательно)
            limit: Количество получаемых отелей с турами (по умолчанию 25)
        
        Returns:
            Словарь/список с данными о турах; при 404 — пустой список [].
        """
        params = {'limit': limit}
        try:
            return self._get(f'tours/search/{search_id}', params=params)
        except TourvisorNotFoundError:
            return []

    def get_search_status(self, search_id: int, operator_status: bool = False) -> Dict[str, Any]:
        """
        Получить статус выполнения поискового запроса.
        При 404 от Tourvisor возвращает пустой словарь.

        API: GET /search/api/v1/tours/search/{searchId}/status

        Args:
            search_id: Идентификатор поискового запроса
            operator_status: Признак отображения расширенного статуса по операторам

        Returns:
            Словарь со статусом (progress, status, timePassed, minPrice и т.п.); при 404 — {}.
        """
        params = {'operatorStatus': str(operator_status).lower()}
        try:
            return self._get(f'tours/search/{search_id}/status', params=params)
        except TourvisorNotFoundError:
            return {}

    def continue_search(self, search_id: int) -> Dict[str, Any]:
        """
        Продолжить поиск туров по searchId.
        При 404 от Tourvisor возвращает пустой словарь.

        API: GET /search/api/v1/tours/search/{searchId}/continue

        Args:
            search_id: Идентификатор поискового запроса

        Returns:
            Словарь с данными о продолжении поиска; при 404 — {}.
        """
        try:
            return self._get(f'tours/search/{search_id}/continue')
        except TourvisorNotFoundError:
            return {}

    def get_tour_detail(self, tour_id: int, currency: str) -> Dict[str, Any]:
        """
        Получить сведения по туру по его идентификатору.

        API: GET /search/api/v1/tours/{tourId}

        Args:
            tour_id: Идентификатор тура
            currency: ISO-код валюты

        Returns:
            Словарь с данными тура (TourOutput).
        """
        params = {'currency': currency}
        return self._get(f'tours/{tour_id}', params=params)

    def get_tour_flights(self, tour_id: int, currency: str) -> Dict[str, Any]:
        """
        Получить сведения по авиарейсам тура и актуальным ценам.

        API: GET /search/api/v1/tours/{tourId}/flights

        Args:
            tour_id: Идентификатор тура
            currency: ISO-код валюты

        Returns:
            Словарь с данными рейсов (flights) и инфо/ошибкой (info/error).
        """
        params = {'currency': currency}
        return self._get(f'tours/{tour_id}/flights', params=params)
