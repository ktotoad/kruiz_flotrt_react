"""
Представления приложения hotels — API по отелям (WSDL).
"""
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from zeep.exceptions import Fault as ZeepFault
from zeep.helpers import serialize_object

from .client import HotelsSoapClient
from .serializers import AvailableHotelsRequestSerializer


class HotelsRootView(APIView):
    """
    GET: проверка доступности API отелей.
    """
    permission_classes = [AllowAny]

    def get(self, request):
        return Response(
            {
                'message': 'Hotels API is available',
                'endpoints': [
                    {'path': '/api/hotels/available-hotels/', 'method': 'POST'},
                ],
            },
            status=status.HTTP_200_OK,
        )


class AvailableHotelsView(APIView):
    """
    POST: запрос доступных отелей через WSDL шлюз (company_id = 28425).

    Тело запроса:
    - city_id (int, обязательно)
    - start_date (str, дата заезда)
    - finish_date (str, дата выезда)
    - max_persons (str, количество постояльцев)

    Авторизация шлюза (WsAuth) берётся из env.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = AvailableHotelsRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        try:
            client = HotelsSoapClient()
            result = client.get_available_hotels(
                city_id=data['city_id'],
                start_date=data['start_date'],
                finish_date=data['finish_date'],
                max_persons=data['max_persons'],
            )
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except ZeepFault as e:
            return Response(
                {'error': 'SOAP fault', 'detail': e.message},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        except Exception as e:
            return Response(
                {'error': f'Ошибка запроса к шлюзу отелей: {str(e)}'},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        # Приводим ответ zeep к JSON-сериализуемому виду (dict/list).
        try:
            out = serialize_object(result, target_cls=dict)
        except Exception:
            out = result
        return Response(out, status=status.HTTP_200_OK)
