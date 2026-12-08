"""
API views для работы с Tourvisor API.
Предоставляет endpoints для получения данных о городах вылета, странах, валютах,
услугах отелей, типах отелей, типах питания, туроператорах, курортах и поиска туров.
"""

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from django.conf import settings
import requests
from .client import TourvisorClient, TourvisorNotFoundError
from .cache_logging import cache_page_with_logging


def _extract_hotels_list(data):
    """Достаёт массив отелей из ответа Tourvisor (разные форматы)."""
    if data is None:
        return []
    if isinstance(data, list):
        return data
    if isinstance(data, dict):
        for key in ('data', 'hotels', 'items'):
            v = data.get(key)
            if isinstance(v, list):
                return v
    return []


def _hotel_item_name(item):
    if not isinstance(item, dict):
        return ''
    return (
        item.get('name')
        or item.get('label')
        or item.get('title')
        or ''
    )


# Один запрос к Tourvisor при поиске по q: максимум отелей в ответе (лимит API / тариф).
TOURVISOR_HOTELS_SEARCH_FETCH_LIMIT = 50000


def _fetch_hotels_filtered_by_query(
    client,
    *,
    country_id,
    region_id,
    category,
    types,
    rating,
    page,
    limit,
    q,
):
    """
    Поиск по названию: один запрос в Tourvisor (page=1, большой limit),
    затем фильтрация по подстроке и нарезка страницы для клиента.
    """
    q_lower = (q or '').strip().lower()
    if not q_lower:
        return []

    try:
        batch = client.get_hotels(
            country_id=country_id,
            region_id=region_id,
            category=category,
            types=types,
            rating=rating,
            page=1,
            limit=TOURVISOR_HOTELS_SEARCH_FETCH_LIMIT,
        )
    except TourvisorNotFoundError:
        batch = {}

    items = _extract_hotels_list(batch)
    seen_ids = set()
    filtered = []

    for item in items:
        if not isinstance(item, dict):
            continue
        hid = item.get('id') or item.get('hotelId') or item.get('value')
        if hid is not None:
            if hid in seen_ids:
                continue
            seen_ids.add(hid)
        name = _hotel_item_name(item).lower()
        if q_lower in name:
            filtered.append(item)

    start = (page - 1) * limit
    end = page * limit
    return filtered[start:end]


@method_decorator(
    cache_page_with_logging(settings.CACHE_TIMEOUT, log_name="departures"),
    name='dispatch',
)
class DeparturesView(APIView):
    """
    API endpoint для получения списка городов вылета.
    
    GET /api/tourvisor/departures/
    """
    permission_classes = [AllowAny]
    
    def get(self, request):
        """
        Получить список городов вылета из Tourvisor API.
        
        Returns:
            Response с данными о городах вылета или ошибкой.
        """
        try:
            client = TourvisorClient()
            data = client.get_departures()
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


@method_decorator(
    cache_page_with_logging(settings.CACHE_TIMEOUT, log_name="countries"),
    name='dispatch',
)
class CountriesView(APIView):
    """
    API endpoint для получения списка стран для указанного города вылета.
    
    GET /api/tourvisor/countries/?departureId=<id>
    """
    permission_classes = [AllowAny]
    
    def get(self, request):
        """
        Получить список стран для указанного города вылета.
        
        Query Parameters:
            departureId (int, required): ID города вылета
        
        Returns:
            Response с данными о странах или ошибкой.
        """
        departure_id = request.query_params.get('departureId')
        
        if not departure_id:
            return Response(
                {'error': 'departureId parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            departure_id = int(departure_id)
        except (ValueError, TypeError):
            return Response(
                {'error': 'departureId must be a valid integer'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            client = TourvisorClient()
            data = client.get_countries(departure_id=departure_id)
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


@method_decorator(
    cache_page_with_logging(settings.CACHE_TIMEOUT, log_name="currencies"),
    name='dispatch',
)
class CurrenciesView(APIView):
    """
    API endpoint для получения списка валют.
    
    GET /api/tourvisor/currencies/
    """
    permission_classes = [AllowAny]
    
    def get(self, request):
        """
        Получить список валют из Tourvisor API.
        
        Returns:
            Response с данными о валютах или ошибкой.
        """
        try:
            client = TourvisorClient()
            data = client.get_currencies()
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


@method_decorator(
    cache_page_with_logging(settings.CACHE_TIMEOUT, log_name="hotel-group-services"),
    name='dispatch',
)
class HotelGroupServicesView(APIView):
    """
    API endpoint для получения списка услуг отеля.
    
    GET /api/tourvisor/hotel-group-services/?countryId=<id>
    """
    permission_classes = [AllowAny]
    
    def get(self, request):
        """
        Получить список услуг отеля для указанной страны.
        
        Query Parameters:
            countryId (int, required): ID страны
        
        Returns:
            Response с данными об услугах отеля или ошибкой.
        """
        country_id = request.query_params.get('countryId')
        
        if not country_id:
            return Response(
                {'error': 'countryId parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            country_id = int(country_id)
        except (ValueError, TypeError):
            return Response(
                {'error': 'countryId must be a valid integer'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            client = TourvisorClient()
            data = client.get_hotel_group_services(country_id=country_id)
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


@method_decorator(
    cache_page_with_logging(settings.CACHE_TIMEOUT, log_name="hotel-types"),
    name='dispatch',
)
class HotelTypesView(APIView):
    """
    API endpoint для получения списка типов отелей.
    
    GET /api/tourvisor/hotel-types/?countryId=<id>
    """
    permission_classes = [AllowAny]
    
    def get(self, request):
        """
        Получить список типов отелей для указанной страны.
        
        Query Parameters:
            countryId (int, required): ID страны
        
        Returns:
            Response с данными о типах отелей или ошибкой.
        """
        country_id = request.query_params.get('countryId')
        
        if not country_id:
            return Response(
                {'error': 'countryId parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            country_id = int(country_id)
        except (ValueError, TypeError):
            return Response(
                {'error': 'countryId must be a valid integer'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            client = TourvisorClient()
            data = client.get_hotel_types(country_id=country_id)
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


@method_decorator(
    cache_page_with_logging(settings.CACHE_TIMEOUT, log_name="meals"),
    name='dispatch',
)
class MealsView(APIView):
    """
    API endpoint для получения списка типов питания.
    
    GET /api/tourvisor/meals/
    """
    permission_classes = [AllowAny]
    
    def get(self, request):
        """
        Получить список типов питания из Tourvisor API.
        
        Returns:
            Response с данными о типах питания или ошибкой.
        """
        try:
            client = TourvisorClient()
            data = client.get_meals()
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


@method_decorator(
    cache_page_with_logging(settings.CACHE_TIMEOUT, log_name="operators"),
    name='dispatch',
)
class OperatorsView(APIView):
    """
    API endpoint для получения списка туроператоров.
    
    GET /api/tourvisor/operators/?departureId=<id>&countryId=<id>
    """
    permission_classes = [AllowAny]
    
    def get(self, request):
        """
        Получить список туроператоров для указанного города вылета и страны.
        
        Query Parameters:
            departureId (int, required): ID города вылета
            countryId (int, required): ID страны
        
        Returns:
            Response с данными о туроператорах или ошибкой.
        """
        departure_id = request.query_params.get('departureId')
        country_id = request.query_params.get('countryId')
        
        if not departure_id:
            return Response(
                {'error': 'departureId parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if not country_id:
            return Response(
                {'error': 'countryId parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            departure_id = int(departure_id)
            country_id = int(country_id)
        except (ValueError, TypeError):
            return Response(
                {'error': 'departureId and countryId must be valid integers'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            client = TourvisorClient()
            data = client.get_operators(departure_id=departure_id, country_id=country_id)
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


@method_decorator(
    cache_page_with_logging(settings.CACHE_TIMEOUT, log_name="regions"),
    name='dispatch',
)
class RegionsView(APIView):
    """
    API endpoint для получения списка курортов.
    
    GET /api/tourvisor/regions/?countryId=<id>
    """
    permission_classes = [AllowAny]
    
    def get(self, request):
        """
        Получить список курортов для указанной страны.
        
        Query Parameters:
            countryId (int, required): ID страны
        
        Returns:
            Response с данными о курортах или ошибкой.
        """
        country_id = request.query_params.get('countryId')
        
        if not country_id:
            return Response(
                {'error': 'countryId parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            country_id = int(country_id)
        except (ValueError, TypeError):
            return Response(
                {'error': 'countryId must be a valid integer'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            client = TourvisorClient()
            data = client.get_regions(country_id=country_id)
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


@method_decorator(
    cache_page_with_logging(settings.CACHE_TIMEOUT, log_name="hotels"),
    name='dispatch',
)
class HotelsView(APIView):
    """
    API endpoint для получения списка отелей (поиск/фильтрация).

    GET /api/tourvisor/hotels/?countryId=<id>
    """
    permission_classes = [AllowAny]

    def get(self, request):
        """
        Получить список отелей из Tourvisor API.

        Query Parameters:
            countryId (int, required): Идентификатор страны
            regionId (int, optional): Идентификатор курорта
            category (int, optional): Категория (от и выше)
            types (list[int], optional): Типы отеля
            rating (number, optional): Рейтинг (от и выше)
            page (int, optional): Страница (default: 1)
            limit (int, optional): Количество элементов на странице (default: 20)
            q (str, optional): Подстрока по названию; один запрос в Tourvisor (limit до 50k), фильтр на сервере

        Returns:
            Response с массивом отелей или ошибкой.
        """
        country_id = request.query_params.get('countryId')
        if not country_id:
            return Response(
                {'error': 'countryId parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            country_id = int(country_id)
        except (ValueError, TypeError):
            return Response(
                {'error': 'countryId must be a valid integer'},
                status=status.HTTP_400_BAD_REQUEST
            )

        region_id = request.query_params.get('regionId')
        category = request.query_params.get('category')
        rating = request.query_params.get('rating')

        # types может прийти как повторяющийся параметр (?types=1&types=2),
        # либо как строка с запятыми (?types=1,2)
        types = request.query_params.getlist('types')
        if len(types) == 1 and isinstance(types[0], str) and ',' in types[0]:
            types = [t.strip() for t in types[0].split(',') if t.strip()]
        if not types:
            types = None

        page = request.query_params.get('page', 1)
        limit = request.query_params.get('limit', 10000)

        try:
            region_id = int(region_id) if region_id else None
            category = int(category) if category else None
            rating = float(rating) if rating else None
            page = int(page)
            limit = int(limit)
            types = [int(t) for t in types] if types else None
        except (ValueError, TypeError):
            return Response(
                {'error': 'Invalid parameter value'},
                status=status.HTTP_400_BAD_REQUEST
            )

        q_raw = (request.query_params.get('q') or request.query_params.get('search') or '').strip()

        try:
            client = TourvisorClient()
            if q_raw:
                page_slice = _fetch_hotels_filtered_by_query(
                    client,
                    country_id=country_id,
                    region_id=region_id,
                    category=category,
                    types=types,
                    rating=rating,
                    page=page,
                    limit=limit,
                    q=q_raw,
                )
                return Response({'data': page_slice}, status=status.HTTP_200_OK)

            data = client.get_hotels(
                country_id=country_id,
                region_id=region_id,
                category=category,
                types=types,
                rating=rating,
                page=page,
                limit=limit,
            )
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


@method_decorator(
    cache_page_with_logging(settings.CACHE_TIMEOUT, log_name="hotel-read"),
    name='dispatch',
)
class HotelDetailView(APIView):
    """
    API endpoint для получения детальной информации об отеле (включая фото).

    GET /api/tourvisor/hotels/<hotelId>/
    """
    permission_classes = [AllowAny]

    def get(self, request, hotel_id):
        try:
            hotel_id = int(hotel_id)
        except (ValueError, TypeError):
            return Response(
                {'error': 'hotelId must be a valid integer'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            client = TourvisorClient()
            data = client.get_hotel_details(hotel_id=hotel_id)
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


@method_decorator(csrf_exempt, name='dispatch')
class TourSearchView(APIView):
    """
    API endpoint для начала поиска туров.
    
    GET /api/tourvisor/tours/search/
    Кэшируется на 1 день.
    """
    authentication_classes = []  # Отключаем SessionAuthentication, чтобы не требовать CSRF для POST
    permission_classes = [AllowAny]

    @staticmethod
    def _get_value(params, key, default=None):
        """
        Унифицированное получение значения параметра из QueryDict (GET) или dict (POST JSON).
        """
        try:
            return params.get(key, default)
        except Exception:
            return default

    @staticmethod
    def _get_list(params, key):
        """
        Унифицированное получение списка значений параметра из QueryDict (getlist) или dict (list/скаляр).
        """
        if hasattr(params, 'getlist'):
            return params.getlist(key)
        value = TourSearchView._get_value(params, key, None)
        if value is None:
            return []
        return value if isinstance(value, list) else [value]

    def _handle_search(self, params):
        """
        Начать поиск туров.
        
        Query Parameters (required):
            departureId (int): ID города вылета
            countryId (int): ID страны
            dateFrom (str): Дата вылета начальная (YYYY-MM-DD)
            dateTo (str): Дата вылета конечная (YYYY-MM-DD)
            nightsFrom (int): Количество ночей от
            nightsTo (int): Количество ночей до
            adults (int): Количество взрослых
            currency (str): ISO-код валюты
        
        Query Parameters (optional):
            onlyCharter (bool): Только чартерные перелёты (default: false)
            childs (list): Возраст детей
            meal (int): Минимальный тип питания
            hotelCategory (int): Минимальная категория отеля
            hotelTypes (list): Тип отеля
            hotelIds (list): Идентификаторы отелей
            hotelServices (list): Услуги в отеле
            hotelRating (int): Рейтинг отеля (0, 2, 3, 4, 5)
            arrivalId (int): ID города прилёта
            regionIds (list): Идентификаторы курортов
            subregionIds (list): Идентификаторы субкурортов
            operatorIds (list): Идентификаторы туроператоров
            priceFrom (int): Цена от
            priceTo (int): Цена до
        
        Returns:
            Response с searchId для получения результатов поиска.
        """
        # Обязательные параметры
        required_params = [
            'departureId', 'countryId', 'dateFrom', 'dateTo',
            'nightsFrom', 'nightsTo', 'adults', 'currency'
        ]
        
        for param in required_params:
            value = self._get_value(params, param, None)
            if value is None or value == '':
                return Response(
                    {'error': f'{param} parameter is required'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        try:
            departure_id = int(self._get_value(params, 'departureId'))
            country_id = int(self._get_value(params, 'countryId'))
            date_from = self._get_value(params, 'dateFrom')
            date_to = self._get_value(params, 'dateTo')
            nights_from = int(self._get_value(params, 'nightsFrom'))
            nights_to = int(self._get_value(params, 'nightsTo'))
            adults = int(self._get_value(params, 'adults'))
            currency = self._get_value(params, 'currency')
            only_charter = str(self._get_value(params, 'onlyCharter', 'false')).lower() == 'true'
            
            # Опциональные параметры
            childs = self._get_list(params, 'childs')
            if childs:
                childs = [int(c) for c in childs]
            else:
                childs = None
            
            meal = self._get_value(params, 'meal')
            meal = int(meal) if meal else None
            
            hotel_category = self._get_value(params, 'hotelCategory')
            hotel_category = int(hotel_category) if hotel_category else None
            
            hotel_types = self._get_list(params, 'hotelTypes')
            hotel_types = [int(ht) for ht in hotel_types] if hotel_types else None
            
            hotel_ids = self._get_list(params, 'hotelIds')
            hotel_ids = [int(hi) for hi in hotel_ids] if hotel_ids else None
            
            hotel_services = self._get_list(params, 'hotelServices')
            hotel_services = [int(hs) for hs in hotel_services] if hotel_services else None
            
            hotel_rating = self._get_value(params, 'hotelRating')
            hotel_rating = int(hotel_rating) if hotel_rating else None
            
            arrival_id = self._get_value(params, 'arrivalId')
            arrival_id = int(arrival_id) if arrival_id else None
            
            region_ids = self._get_list(params, 'regionIds')
            region_ids = [int(ri) for ri in region_ids] if region_ids else None
            
            subregion_ids = self._get_list(params, 'subregionIds')
            subregion_ids = [int(sri) for sri in subregion_ids] if subregion_ids else None
            
            operator_ids = self._get_list(params, 'operatorIds')
            operator_ids = [int(oi) for oi in operator_ids] if operator_ids else None
            
            price_from = self._get_value(params, 'priceFrom')
            price_from = int(price_from) if price_from else None
            
            price_to = self._get_value(params, 'priceTo')
            price_to = int(price_to) if price_to else None
            
            client = TourvisorClient()
            data = client.search_tours(
                departure_id=departure_id,
                country_id=country_id,
                date_from=date_from,
                date_to=date_to,
                nights_from=nights_from,
                nights_to=nights_to,
                adults=adults,
                currency=currency,
                only_charter=only_charter,
                childs=childs,
                meal=meal,
                hotel_category=hotel_category,
                hotel_types=hotel_types,
                hotel_ids=hotel_ids,
                hotel_services=hotel_services,
                hotel_rating=hotel_rating,
                arrival_id=arrival_id,
                region_ids=region_ids,
                subregion_ids=subregion_ids,
                operator_ids=operator_ids,
                price_from=price_from,
                price_to=price_to
            )
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': f'Invalid parameter value: {str(e)}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    def get(self, request):
        """
        GET-версия старта поиска (параметры в query string).
        """
        return self._handle_search(request.query_params)

    def post(self, request):
        """
        POST-версия старта поиска (параметры в JSON body).
        """
        return self._handle_search(request.data)


class TourSearchResultsView(APIView):
    """
    API endpoint для получения результатов поиска туров.
    
    GET /api/tourvisor/tours/search/<searchId>/
    Кэшируется на 1 день.
    """
    permission_classes = [AllowAny]
    
    def get(self, request, search_id):
        """
        Получить результаты поиска туров по searchId.
        
        Query Parameters:
            limit (int, optional): Количество получаемых отелей с турами (default: 25)
        
        Returns:
            Response с данными о турах.
        """
        try:
            search_id = int(search_id)
        except (ValueError, TypeError):
            return Response(
                {'error': 'searchId must be a valid integer'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        limit = request.query_params.get('limit', 25)
        try:
            limit = int(limit)
        except (ValueError, TypeError):
            return Response(
                {'error': 'limit must be a valid integer'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            client = TourvisorClient()
            data = client.get_search_results(search_id=search_id, limit=limit)
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class TourSearchStatusView(APIView):
    """
    API endpoint для получения статуса выполнения поискового запроса.

    GET /api/tourvisor/tours/search/<searchId>/status/
    """
    permission_classes = [AllowAny]

    def get(self, request, search_id):
        """
        Получить статус выполнения поиска по searchId.

        Query Parameters:
            operatorStatus (bool, optional): Расширенный статус по операторам (default: false)
        """
        try:
            search_id = int(search_id)
        except (ValueError, TypeError):
            return Response(
                {'error': 'searchId must be a valid integer'},
                status=status.HTTP_400_BAD_REQUEST
            )

        operator_status = request.query_params.get('operatorStatus', 'false').lower() == 'true'

        try:
            client = TourvisorClient()
            data = client.get_search_status(search_id=search_id, operator_status=operator_status)
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class TourSearchContinueView(APIView):
    """
    API endpoint для продолжения поиска туров.

    GET /api/tourvisor/tours/search/<searchId>/continue/
    """
    permission_classes = [AllowAny]

    def get(self, request, search_id):
        """
        Продолжить поиск туров по searchId.
        """
        try:
            search_id = int(search_id)
        except (ValueError, TypeError):
            return Response(
                {'error': 'searchId must be a valid integer'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            client = TourvisorClient()
            data = client.continue_search(search_id=search_id)
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


@method_decorator(
    cache_page_with_logging(settings.CACHE_TIMEOUT, log_name="tour-read"),
    name='dispatch',
)
class TourDetailView(APIView):
    """
    API endpoint для получения сведений по туру по его идентификатору.

    GET /api/tourvisor/tours/<tourId>/?currency=<ISO>
    """
    permission_classes = [AllowAny]

    def get(self, request, tour_id):
        """
        Получить информацию о туре по его идентификатору.

        Query Parameters (required):
            currency (str): ISO-код валюты
        """
        try:
            tour_id = int(tour_id)
        except (ValueError, TypeError):
            return Response(
                {'error': 'tourId must be a valid integer'},
                status=status.HTTP_400_BAD_REQUEST
            )

        currency = request.query_params.get('currency')
        if not currency:
            return Response(
                {'error': 'currency parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            client = TourvisorClient()
            data = client.get_tour_detail(tour_id=tour_id, currency=currency)
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


@method_decorator(
    cache_page_with_logging(60, log_name="tour-flights"),
    name='dispatch',
)
class TourFlightsView(APIView):
    """
    API endpoint для получения сведений по рейсам тура и актуальным ценам.

    GET /api/tourvisor/tours/<tourId>/flights/?currency=<ISO>
    """
    permission_classes = [AllowAny]

    def get(self, request, tour_id):
        """
        Получить рейсы тура по его идентификатору.

        Query Parameters (required):
            currency (str): ISO-код валюты
        """
        try:
            tour_id = int(tour_id)
        except (ValueError, TypeError):
            return Response(
                {'error': 'tourId must be a valid integer'},
                status=status.HTTP_400_BAD_REQUEST
            )

        currency = request.query_params.get('currency')
        if not currency:
            return Response(
                {'error': 'currency parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            client = TourvisorClient()
            data = client.get_tour_flights(tour_id=tour_id, currency=currency)
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
