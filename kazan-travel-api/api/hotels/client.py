"""
SOAP-клиент для WSDL API отелей (NEXTA Hotel API 1.1.5).

Шлюз: https://test.nexta.systems/Api/connect/Soap/Hotel/1.1.5
Операция: getAvailableHotels.

Авторизация задаётся переменными окружения:
- HOTELS_WSDL_URL — URL WSDL (по умолчанию — NEXTA Hotel 1.1.5)
- HOTELS_SOAP_LOGIN, HOTELS_SOAP_PSW, HOTELS_SOAP_TERMINAL, HOTELS_SOAP_REPRESENT_ID
"""

import os
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, Optional

import zeep
from zeep.exceptions import Fault as ZeepFault
from zeep.transports import Transport

# NEXTA Hotel SOAP API 1.1.5 (getAvailableHotels и др.)
DEFAULT_WSDL_URL = 'https://test.nexta.systems/Api/connect/Soap/Hotel/1.1.5'
# Статичный идентификатор компании для запросов отелей
COMPANY_ID = 28425

# Каталог для сохранения запросов/ответов SOAP (для отладки)
SOAP_DEBUG_DIR = Path(__file__).resolve().parent.parent / 'debug_responses' / 'hotels_soap'


class _SoapDebugTransport(Transport):
    """
    Транспорт zeep, сохраняющий тело запроса и ответа в файлы.
    Файлы: debug_responses/hotels_soap/request_<timestamp>.xml, response_<timestamp>.xml
    """

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._last_request_path: Optional[str] = None
        self._last_response_path: Optional[str] = None

    def post(self, address: str, message: bytes, headers: Optional[Dict] = None):
        ts = datetime.now().strftime('%Y%m%d_%H%M%S')
        SOAP_DEBUG_DIR.mkdir(parents=True, exist_ok=True)
        request_path = SOAP_DEBUG_DIR / f'request_{ts}.xml'
        response_path = SOAP_DEBUG_DIR / f'response_{ts}.xml'
        self._last_request_path = str(request_path)
        self._last_response_path = str(response_path)

        request_body = message.decode('utf-8', errors='replace')
        request_path.write_text(request_body, encoding='utf-8')

        response = super().post(address, message, headers or {})

        response_body = response.content
        if isinstance(response_body, bytes):
            try:
                response_text = response_body.decode('utf-8', errors='replace')
            except Exception:
                response_text = repr(response_body)
        else:
            response_text = str(response_body)
        response_path.write_text(response_text, encoding='utf-8')

        return response

    def get(self, address: str, params: Optional[Dict] = None, headers: Optional[Dict] = None):
        """Сохранение загруженного WSDL (GET) в файл для отладки."""
        ts = datetime.now().strftime('%Y%m%d_%H%M%S')
        SOAP_DEBUG_DIR.mkdir(parents=True, exist_ok=True)
        response = super().get(address, params or {}, headers or {})
        wsdl_path = SOAP_DEBUG_DIR / f'wsdl_{ts}.xml'
        try:
            content = response.content
            if isinstance(content, bytes):
                text = content.decode('utf-8', errors='replace')
            else:
                text = str(content)
            wsdl_path.write_text(text, encoding='utf-8')
        except Exception:
            pass
        return response


def _get_auth() -> Dict[str, str]:
    """Собирает WsAuth из переменных окружения."""
    login = os.getenv('HOTELS_SOAP_LOGIN')
    psw = os.getenv('HOTELS_SOAP_PSW')
    terminal = os.getenv('HOTELS_SOAP_TERMINAL')
    represent_id = os.getenv('HOTELS_SOAP_REPRESENT_ID')
    if not all([login, psw, terminal, represent_id]):
        raise ValueError(
            'Hotels SOAP auth required: set HOTELS_SOAP_LOGIN, HOTELS_SOAP_PSW, '
            'HOTELS_SOAP_TERMINAL, HOTELS_SOAP_REPRESENT_ID'
        )
    return {
        'login': login,
        'psw': psw,
        'terminal': terminal,
        'represent_id': represent_id,
    }


def _get_wsdl_url() -> str:
    """URL WSDL из окружения или дефолт NEXTA Hotel 1.1.5."""
    url = os.getenv('HOTELS_WSDL_URL', DEFAULT_WSDL_URL).strip()
    return url or DEFAULT_WSDL_URL


class HotelsSoapClient:
    """
    Клиент для запросов к WSDL API отелей.

    Структура запроса (основа):
    - auth (WsAuth): login, psw, terminal, represent_id
    - company_id: статичный 28425
    - city_id (integer)
    - filter_data (WsAvailableHotelsRequest): start_Date, finish_Date, max_persons
    """

    def __init__(
        self,
        wsdl_url: Optional[str] = None,
        auth: Optional[Dict[str, str]] = None,
    ):
        """
        Args:
            wsdl_url: URL WSDL. По умолчанию — HOTELS_WSDL_URL.
            auth: Данные WsAuth. По умолчанию — из env (HOTELS_SOAP_*).
        """
        self._wsdl_url = wsdl_url or _get_wsdl_url()
        self._auth = auth or _get_auth()
        self._client: Optional[zeep.Client] = None
        self._transport = _SoapDebugTransport()

    @property
    def client(self) -> zeep.Client:
        """Ленивая инициализация zeep.Client по WSDL (с сохранением запроса/ответа в файлы)."""
        if self._client is None:
            self._client = zeep.Client(wsdl=self._wsdl_url, transport=self._transport)
        return self._client

    def _build_request(
        self,
        city_id: int,
        start_date: str,
        finish_date: str,
        max_persons: str,
        limit: int = 20,
    ) -> Dict[str, Any]:
        """
        Собирает тело запроса: auth, company_id (статичный), city_id, filter_data.

        start_date / finish_date — даты заезда/выезда (строка в формате, ожидаемом WSDL).
        max_persons — количество постояльцев (строка).
        limit — макс. количество записей в ответе (по умолчанию 20).
        """
        return {
            'auth': self._auth,
            'company_id': COMPANY_ID,
            'city_id': city_id,
            'filter_data': {
                'start_Date': start_date,
                'finish_Date': finish_date,
                'max_persons': max_persons,
                'limit': limit,
            },
        }

    def get_available_hotels(
        self,
        city_id: int,
        start_date: str,
        finish_date: str,
        max_persons: str,
    ) -> Any:
        """
        Запрос доступных отелей по городу и фильтру дат/гостей (company_id фиксирован).

        Args:
            city_id: Идентификатор города.
            start_date: Дата заезда (строка, формат по спецификации WSDL).
            finish_date: Дата выезда (строка).
            max_persons: Количество постояльцев (строка).

        Returns:
            Результат вызова SOAP-операции (зависит от WSDL).

        Raises:
            ValueError: Не заданы обязательные параметры или env.
            ZeepFault: Ошибка SOAP от шлюза.
        """
        operation_name = 'getAvailableHotels'
        body = self._build_request(
            city_id=city_id,
            start_date=start_date,
            finish_date=finish_date,
            max_persons=max_persons,
        )
        service = self.client.service
        operation = getattr(service, operation_name, None)
        if operation is None:
            raise ValueError(
                f'Operation "{operation_name}" not found in WSDL.'
            )
        return operation(**body)
