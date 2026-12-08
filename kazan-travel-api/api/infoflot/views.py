"""
API views для проксирования запросов к Infoflot API.
"""

import json
import logging
from urllib.parse import urlparse

import requests
from django.conf import settings
from django.http import HttpResponse

logger_cruises = logging.getLogger("infoflot.cruises")
from django.utils.decorators import method_decorator
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny

from .client import InfoflotClient, POINTS_IN_ROUTES_TYPE_CHOICES
from .cache_logging import cache_page_with_logging


class CruisesView(APIView):
    """
    Поиск круизов. Проксирует GET-параметры в Infoflot API.

    GET /api/infoflot/cruises/?limit=20&page=1&...
    """

    permission_classes = [AllowAny]

    def get(self, request):
        # Все query-параметры в Infoflot; несколько значений — через запятую
        params = {}
        for key in request.query_params:
            values = request.query_params.getlist(key)
            params[key] = values[0] if len(values) == 1 else ','.join(str(v) for v in values)
        # Валюта по умолчанию (1 = рубли) для корректной работы minPriceFrom/maxPriceTo
        params.setdefault('currency', '1')
        try:
            client = InfoflotClient()
            data = client.get_cruises(params=params)
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


@method_decorator(
    cache_page_with_logging(
        getattr(settings, 'CACHE_TIMEOUT', 86400),
        log_name='infoflot-cities-departures',
    ),
    name='dispatch',
)
class CitiesDeparturesView(APIView):
    """
    Список городов отправления круизов по России и СНГ.

    GET /api/infoflot/cities-departures/
    """

    permission_classes = [AllowAny]

    def get(self, request):
        try:
            client = InfoflotClient()
            data = client.get_cities_departures()
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


@method_decorator(
    cache_page_with_logging(
        getattr(settings, 'CACHE_TIMEOUT', 86400),
        log_name='infoflot-city-departure',
    ),
    name='dispatch',
)
class CityDepartureView(APIView):
    """
    Информация об одном городе отправления.

    GET /api/infoflot/cities-departures/{city_id}/
    """

    permission_classes = [AllowAny]

    def get(self, request, city_id):
        try:
            client = InfoflotClient()
            data = client.get_city_departure(city_id=int(city_id))
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


@method_decorator(
    cache_page_with_logging(
        getattr(settings, 'CACHE_TIMEOUT', 86400),
        log_name='infoflot-city',
    ),
    name='dispatch',
)
class CityView(APIView):
    """
    Информация об одном городе.

    GET /api/infoflot/cities/{city_id}/
    """

    permission_classes = [AllowAny]

    def get(self, request, city_id):
        try:
            client = InfoflotClient()
            data = client.get_city(city_id=int(city_id))
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


@method_decorator(
    cache_page_with_logging(
        getattr(settings, 'CACHE_TIMEOUT', 86400),
        log_name='infoflot-points-in-routes',
    ),
    name='dispatch',
)
class PointsInRoutesView(APIView):
    """
    Список точек на маршрутах (для выбора города при поиске круизов).

    GET /api/infoflot/points-in-routes/?type=riverAsOnMainSite

    Query Parameters:
        type (required): riverAsOnMainSite | fromSochiAsOnMainSite |
                        turkishRivieraAsOnMainSite | riverForeignAsOnMainSite | seaAsOnMainSite
    """

    permission_classes = [AllowAny]

    def get(self, request):
        # type всегда из query (?type=...); без дефолта riverAsOnMainSite —
        # иначе морские и зарубежные круизы получают речные точки.
        type_param = (request.query_params.get("type") or "").strip()
        if not type_param:
            return Response(
                {
                    'error': 'type parameter is required',
                    'allowed_values': list(POINTS_IN_ROUTES_TYPE_CHOICES),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        if type_param not in POINTS_IN_ROUTES_TYPE_CHOICES:
            return Response(
                {
                    'error': f'type must be one of {list(POINTS_IN_ROUTES_TYPE_CHOICES)}',
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            client = InfoflotClient()
            data = client.get_points_in_routes(type=type_param)
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


@method_decorator(
    cache_page_with_logging(
        getattr(settings, 'CACHE_TIMEOUT', 86400),
        log_name='infoflot-cruise',
    ),
    name='dispatch',
)
class CruiseView(APIView):
    """
    Поиск круиза. Проксирует GET-параметры в Infoflot API.

    GET /api/infoflot/cruises/{cruise_id}
    """

    permission_classes = [AllowAny]

    def get(self, request, cruise_id):
        try:
            client = InfoflotClient()
            data = client.get_cruise(cruise_id=int(cruise_id))
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

@method_decorator(
    cache_page_with_logging(
        getattr(settings, 'CACHE_TIMEOUT', 86400),
        log_name='infoflot-cruise-cabin',
    ),
    name='dispatch',
)
class CruiseCabinsView(APIView):
    """
    Поиск кают круиза. Проксирует GET-параметры в Infoflot API.

    GET /api/infoflot/cruises/{cruise_id}/cabins
    """

    permission_classes = [AllowAny]

    def get(self, request, cruise_id):
        try:
            client = InfoflotClient()
            data = client.get_cruise_cabins(cruise_id=int(cruise_id))
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


@method_decorator(
    cache_page_with_logging(
        getattr(settings, 'CACHE_TIMEOUT', 86400),
        log_name='infoflot-ship',
    ),
    name='dispatch',
)
class ShipView(APIView):
    """
    Поиск теплохода. Проксирует GET в Infoflot API.

    GET /api/infoflot/ship/{ship_id}/
    """

    permission_classes = [AllowAny]

    def get(self, request, ship_id):
        try:
            client = InfoflotClient()
            data = client.get_ship(ship_id=int(ship_id))
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


_SCHEME_HOSTS = {
    "old.infoflot.com",
    "booking.infoflot.com",
    "infoflot.com",
    "www.infoflot.com",
    "restapi.infoflot.com",
}


class ShipSchemeProxyView(APIView):
    """
    Прокси SVG/PNG схемы теплохода. Браузер не может читать файл Infoflot из-за CORS.

    GET /api/infoflot/ship-scheme/?url=https://old.infoflot.com/...
    """

    permission_classes = [AllowAny]

    def get(self, request):
        raw = request.query_params.get("url", "")
        parsed = urlparse(raw)
        if parsed.scheme != "https" or (parsed.hostname or "") not in _SCHEME_HOSTS:
            return Response({"error": "Недопустимый адрес схемы"}, status=status.HTTP_400_BAD_REQUEST)
        try:
            upstream = requests.get(raw, timeout=20, allow_redirects=False)
        except requests.RequestException as e:
            return Response({"error": str(e)}, status=status.HTTP_502_BAD_GATEWAY)
        if upstream.status_code != 200:
            return Response(
                {"error": f"Схема недоступна: {upstream.status_code}"},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        content_type = upstream.headers.get("Content-Type", "image/svg+xml").split(";")[0]
        response = HttpResponse(upstream.content, content_type=content_type)
        response["Cache-Control"] = "public, max-age=86400"
        return response


def _query_params_to_dict(request):
    """Собирает query-параметры в словарь: один ключ — одно значение или запятая для списка."""
    params = {}
    for key in request.query_params:
        values = request.query_params.getlist(key)
        params[key] = values[0] if len(values) == 1 else ','.join(str(v) for v in values)
    return params


@method_decorator(
    cache_page_with_logging(
        getattr(settings, 'CACHE_TIMEOUT', 86400),
        log_name='infoflot-sea-categories-v2',
    ),
    name='dispatch',
)
class SeaCategoriesV2View(APIView):
    """
    Категории кают круиза (Sea). Проксирует GET-параметры в Infoflot API.

    GET /api/infoflot/cruises/SeaCategoriesV2/{cruise_id}/
    Query: adults, children, childrenAge
    """

    permission_classes = [AllowAny]

    def get(self, request, cruise_id):
        params = _query_params_to_dict(request)
        try:
            client = InfoflotClient()
            data = client.get_sea_categories_v2(cruise_id=cruise_id, params=params)
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


@method_decorator(
    cache_page_with_logging(
        getattr(settings, 'CACHE_TIMEOUT', 86400),
        log_name='infoflot-sea-cabins',
    ),
    name='dispatch',
)
class SeaCabinsView(APIView):
    """
    Каюты круиза (Sea). Проксирует GET-параметры в Infoflot API.

    GET /api/infoflot/cruises/SeaCabins/{cruise_id}/
    Query: category_id, fare_id, adults, children, childrenAge
    """

    permission_classes = [AllowAny]

    def get(self, request, cruise_id):
        params = _query_params_to_dict(request)
        try:
            client = InfoflotClient()
            data = client.get_sea_cabins(cruise_id=cruise_id, params=params)
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


@method_decorator(
    cache_page_with_logging(
        getattr(settings, 'CACHE_TIMEOUT', 86400),
        log_name='infoflot-cabins-search',
    ),
    name='dispatch',
)
class CruiseCabinsSearchView(APIView):
    """
    Поиск кают круиза по составу гостей. Проксирует GET-параметры в Infoflot API.

    GET /api/infoflot/cruises/{cruise_id}/cabins/search/
    Query: adult_count, retiree_count, child_place_count, child_without_place_count,
           children_age, children_age_without_place
    """

    permission_classes = [AllowAny]

    def get(self, request, cruise_id):
        params = _query_params_to_dict(request)
        try:
            client = InfoflotClient()
            data = client.get_cruise_cabins_search(cruise_id=cruise_id, params=params)
            return Response(data, status=status.HTTP_200_OK)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
        except requests.RequestException as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        except Exception as e:
            return Response(
                {'error': f'Unexpected error: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )