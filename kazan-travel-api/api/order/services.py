"""
Сервисы приложения order — создание заявки на тур по данным Tourvisor.
"""
import json
import logging
import os
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any, Dict, Optional
from urllib.parse import urlparse

import requests
from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.contenttypes.models import ContentType
from django.db import IntegrityError
from django.db.models import Q

from personal.models import UserProfile

from tourvisor_api.client import TourvisorClient
from infoflot.client import InfoflotClient

from .models import (
    TourOrder,
    TourOrderDetail,
    TourOrderFlight,
    TourOrderFlightSegment,
    CruiseOrder,
    CruiseOrderDetail,
    CruiseOrderShip,
    CruiseOrderTimetableStop,
    CruiseOrderImage,
    CruiseOrderShipCabinType,
    CruiseOrderShipCabinTypePhoto,
    CruiseOrderSelectedCabin,
    CruiseOrderCabinService,
    UonLead,
)

User = get_user_model()

logger = logging.getLogger(__name__)

# Каталог для сохранения ответов API при создании заявки (отладка)
DEBUG_RESPONSES_DIR = Path(settings.BASE_DIR) / 'debug_responses'

UON_TIMEOUT = 10


def _format_date_for_uon(value) -> str:
    """Возвращает дату в формате Y-m-d для U-ON."""
    if not value:
        return ''
    if hasattr(value, 'strftime'):
        return value.strftime('%Y-%m-%d')
    return str(value)[:10]


def _resolve_uon_source(order) -> str:
    """Подбирает source в зависимости от типа заявки."""
    if isinstance(order, TourOrder):
        return 'Заявка тур с сайта Куда.РУ'
    if isinstance(order, CruiseOrder):
        return 'Заявка круиз с сайта Куда.РУ'
    return 'Заявка с сайта Куда.РУ'


def _resolve_uon_note(order) -> str:
    """Возвращает примечание для U-ON по данным detail."""
    try:
        detail = getattr(order, 'detail', None)
    except Exception:
        detail = None
    if detail is None:
        return ''
    if isinstance(order, TourOrder):
        tour_id = (getattr(detail, 'tour_identifier', '') or '').strip()
        name = (getattr(detail, 'name', '') or '').strip()
        parts = []
        if tour_id:
            parts.append(f'ID Турвизор: {tour_id}')
        if name:
            parts.append(f'Название: {name}')
        return '; '.join(parts)[:500]
    if isinstance(order, CruiseOrder):
        cruise_id = (getattr(detail, 'cruise_identifier', '') or '').strip()
        name = (getattr(detail, 'name', '') or '').strip()
        beautiful_name = (getattr(detail, 'beautiful_name', '') or '').strip()
        route_short = (getattr(detail, 'route_short', '') or '').strip()
        parts = []
        if cruise_id:
            parts.append(f'ID Инфофлот: {cruise_id}')
        if name:
            parts.append(f'Название: {name}')
        if beautiful_name:
            parts.append(f'Красивое название: {beautiful_name}')
        if route_short:
            parts.append(f'Маршрут (кратко): {route_short}')
        return '; '.join(parts)[:500]
    return ''


def _extract_uon_key() -> str:
    """Возвращает API key U-ON из settings или из UON_LEAD_CREATE_URL."""
    key = (getattr(settings, 'UON_API_KEY', '') or '').strip()
    if key:
        return key
    create_url = (getattr(settings, 'UON_LEAD_CREATE_URL', '') or '').strip()
    # Ожидается формат: https://api.u-on.ru/{key}/lead/create.json
    if '/lead/create.json' in create_url:
        try:
            parsed = urlparse(create_url)
            parts = [p for p in parsed.path.split('/') if p]
            if len(parts) >= 2 and parts[-2] == 'lead' and parts[-1] == 'create.json':
                return parts[-3] if len(parts) >= 3 else ''
        except Exception:
            return ''
    return ''


def _coerce_uon_int(value: Any) -> Optional[int]:
    """Приведение id/client_id из ответа U-ON к int или None."""
    if value is None or value == '':
        return None
    try:
        return int(value)
    except (TypeError, ValueError):
        return None


def _uon_bonus_flag_numeric(value: Any) -> float:
    """Числовое значение флагов increase/decrease в движении бонусов (строка или число)."""
    if value is None or value == '':
        return 0.0
    try:
        return float(str(value).strip().replace(',', '.'))
    except (TypeError, ValueError):
        return 0.0


def balance_from_uon_bcard_bonus_records(raw: Any) -> int:
    """
    Сумма бонусов по ответу bcard-bonus-by-user: по каждой записи records
    при increase > 0 прибавляет amount, при decrease > 0 вычитает amount.
    Пустой список или отсутствие records → 0.
    """
    if not isinstance(raw, dict):
        return 0
    records = raw.get('records')
    if not isinstance(records, list) or not records:
        return 0
    total = 0
    for item in records:
        if not isinstance(item, dict):
            continue
        amt = _coerce_uon_int(item.get('amount'))
        if amt is None:
            amt = 0
        dec = _uon_bonus_flag_numeric(item.get('decrease'))
        inc = _uon_bonus_flag_numeric(item.get('increase'))
        if dec > 0:
            total -= amt
        elif inc > 0:
            total += amt
    return total


def fetch_uon_bcard_bonus_by_user(uon_client_id: int) -> Dict[str, Any]:
    """
    Запрос к U-ON: bcard-bonus-by-user/{id}.json.
    Возвращает: ok, balance (int), raw (JSON или None), error (при сбое).
    HTTP 404 и отсутствие движений трактуются как balance=0.
    """
    key = _extract_uon_key()
    if not key:
        return {
            'ok': False,
            'error': 'UON_API_KEY is not configured',
            'raw': None,
            'balance': 0,
        }
    url = f'https://api.u-on.ru/{key}/bcard-bonus-by-user/{uon_client_id}.json'
    headers = {'Accept': 'application/json'}
    try:
        resp = requests.get(
            url,
            params={'_format': 'json'},
            headers=headers,
            timeout=UON_TIMEOUT,
        )
        if resp.status_code == 404:
            logger.info('U-ON bcard-bonus-by-user/%s: 404 → balance 0', uon_client_id)
            return {'ok': True, 'error': None, 'raw': None, 'balance': 0}
        resp.raise_for_status()
        raw = resp.json()
    except requests.RequestException as exc:
        logger.warning('U-ON bcard-bonus-by-user/%s request failed: %s', uon_client_id, exc)
        return {'ok': False, 'error': str(exc), 'raw': None, 'balance': 0}
    except ValueError:
        logger.warning('U-ON bcard-bonus-by-user/%s: invalid JSON', uon_client_id)
        return {'ok': False, 'error': 'Invalid JSON from U-ON', 'raw': None, 'balance': 0}

    logger.info('U-ON bcard-bonus-by-user/%s response: %s', uon_client_id, raw)
    balance = balance_from_uon_bcard_bonus_records(raw)
    return {'ok': True, 'error': None, 'raw': raw, 'balance': balance}


def _uon_client_id_from_get_lead_response(detail: dict) -> Optional[int]:
    """
    U-ON GET lead/{id}.json отдаёт {'result': 200, 'lead': [{..., 'client_id': N, ...}]}
    или client_id на верхнем уровне.
    """
    cid = _coerce_uon_int(detail.get('client_id'))
    if cid is not None:
        return cid
    lead = detail.get('lead')
    if isinstance(lead, list):
        for item in lead:
            if isinstance(item, dict):
                cid = _coerce_uon_int(item.get('client_id'))
                if cid is not None:
                    return cid
        return None
    if isinstance(lead, dict):
        return _coerce_uon_int(lead.get('client_id'))
    return None


def _sync_uon_client_id_from_create_response(user: User, create_payload: dict) -> None:
    """
    После успешного POST lead/create: GET lead/{id}.json, поле client_id → UserProfile.uon_client_id.
    Ошибки загрузки деталей не меняют статус UonLead (лид уже создан).
    """
    if not isinstance(create_payload, dict):
        return
    lead_pk = _coerce_uon_int(create_payload.get('id'))
    if lead_pk is None:
        return
    key = _extract_uon_key()
    if not key:
        return
    detail_url = f'https://api.u-on.ru/{key}/lead/{lead_pk}.json'
    headers = {'Accept': 'application/json'}
    dresp = requests.get(
        detail_url,
        params={'_format': 'json'},
        headers=headers,
        timeout=UON_TIMEOUT,
    )
    dresp.raise_for_status()
    detail = dresp.json()
    # logger.info(
    #     'U-ON GET lead/%s detail (user_id=%s): %s',
    #     lead_pk,
    #     getattr(user, 'pk', None),
    #     detail,
    # )
    if not isinstance(detail, dict):
        return
    client_id = _uon_client_id_from_get_lead_response(detail)
    if client_id is None:
        return
    profile, _ = UserProfile.objects.get_or_create(user=user)
    profile.uon_client_id = client_id
    profile.save(update_fields=['uon_client_id', 'updated_at'])


def _extract_file_urls(files_value: Any) -> list[str]:
    """Пытается извлечь URL-адреса файлов из lead.files."""
    urls = []
    if not isinstance(files_value, list):
        return urls
    for item in files_value:
        if isinstance(item, str):
            if item.startswith('http://') or item.startswith('https://'):
                urls.append(item)
            continue
        if not isinstance(item, dict):
            continue
        for key in ('url', 'file', 'link', 'href', 'src', 'download_url'):
            val = item.get(key)
            if isinstance(val, str) and (val.startswith('http://') or val.startswith('https://')):
                urls.append(val)
                break
    return urls


def process_uon_file_webhook(payload: dict) -> dict:
    """
    Обрабатывает webhook U-ON type_id=20:
    1) запрашивает lead/{r_id}.json
    2) скачивает вложения локально
    3) сохраняет их метаданные в UonLead.files_json
    """
    type_id = str(payload.get('type_id') or '')
    if type_id != '20':
        return {'ok': True, 'ignored': True, 'reason': 'unsupported type_id'}

    r_id = payload.get('r_id')
    try:
        lead_id = int(r_id)
    except (TypeError, ValueError):
        return {'ok': False, 'error': 'invalid r_id'}

    key = _extract_uon_key()
    if not key:
        return {'ok': False, 'error': 'UON_API_KEY is not configured'}

    lead_url = f'https://api.u-on.ru/{key}/lead/{lead_id}.json'
    resp = requests.get(lead_url, params={'_format': 'json'}, timeout=UON_TIMEOUT)
    resp.raise_for_status()
    lead_data = resp.json()

    files_value = lead_data.get('files') if isinstance(lead_data, dict) else None
    file_urls = _extract_file_urls(files_value)

    media_root = Path(getattr(settings, 'MEDIA_ROOT', '/tmp'))
    files_dir = media_root / 'uon_files' / str(lead_id)
    files_dir.mkdir(parents=True, exist_ok=True)

    saved_files = []
    for idx, url in enumerate(file_urls):
        try:
            dresp = requests.get(url, timeout=UON_TIMEOUT)
            dresp.raise_for_status()
            filename = os.path.basename(urlparse(url).path) or f'file_{idx + 1}'
            filepath = files_dir / filename
            filepath.write_bytes(dresp.content)
            saved_files.append(
                {
                    'source_url': url,
                    'filename': filename,
                    'relative_path': str(filepath.relative_to(media_root)),
                    'size': len(dresp.content),
                }
            )
        except Exception as e:
            saved_files.append({'source_url': url, 'error': str(e)})

    # Пытаемся найти ранее созданный UonLead по id заявки U-ON в response_json
    lead = (
        UonLead.objects.filter(
            Q(response_json__id=str(lead_id))
            | Q(response_json__id=lead_id)
            | Q(response_json__id_system=str(lead_id))
            | Q(response_json__id_system=lead_id)
            | Q(response_json__id_internal=str(lead_id))
            | Q(response_json__id_internal=lead_id)
        )
        .order_by('-created_at')
        .first()
    )
    if lead:
        lead.files_json = {
            'webhook': payload,
            'lead': lead_data,
            'saved_files': saved_files,
        }
        lead.save(update_fields=['files_json', 'updated_at'])

    return {'ok': True, 'lead_id': lead_id, 'saved_files_count': len(saved_files)}


def _collect_uon_lead_payload(*, user: User, order, source: str = '') -> tuple[str, str, str, str, dict]:
    """
    Имя/телефон/email и тело запроса для U-ON: профиль пользователя, затем плательщик заказа.
    Возвращает (source, u_name, u_phone, u_email, request_data).
    """
    profile = None
    try:
        profile = user.profile
    except Exception:
        profile = None

    u_name = ''
    u_phone = ''
    u_email = ''
    if profile is not None:
        u_name = f'{(profile.first_name or "").strip()} {(profile.last_name or "").strip()}'.strip()
        u_phone = (profile.phone or '').strip()
        u_email = (profile.email or '').strip()

    payer = getattr(order, 'payer', None)
    if payer is not None:
        if not u_name:
            u_name = (
                f'{(getattr(payer, "first_name", None) or "").strip()} '
                f'{(getattr(payer, "last_name", None) or "").strip()}'
            ).strip()
        if not u_phone:
            u_phone = (getattr(payer, 'phone', None) or '').strip()
        if not u_email:
            u_email = (getattr(payer, 'email', None) or '').strip()

    if not u_email:
        u_email = (getattr(user, 'email', '') or '').strip()

    resolved_source = source or _resolve_uon_source(order)

    date_from = _format_date_for_uon(getattr(order, 'date_departure', None))
    date_to = _format_date_for_uon(getattr(order, 'date_return', None))
    note = _resolve_uon_note(order)
    request_data = {
        'source': resolved_source,
        'u_name': u_name,
        'u_phone': u_phone,
        'u_email': u_email,
        'date_from': date_from,
        'date_to': date_to,
        'note': note,
    }
    return resolved_source, u_name, u_phone, u_email, request_data


def _uon_missing_contact_error_text(u_phone: str, u_email: str) -> str:
    missing = []
    if not u_phone:
        missing.append('телефон')
    if not u_email:
        missing.append('email')
    return f'Не заполнены обязательные поля: {", ".join(missing)}.'


def _post_uon_lead_create(lead: UonLead, request_data: dict) -> None:
    """POST lead/create в U-ON; обновляет lead (SUCCESS или FAILED)."""
    url = getattr(settings, 'UON_LEAD_CREATE_URL', '').strip()
    if not url:
        lead.status = UonLead.Status.FAILED
        lead.error_text = 'UON_LEAD_CREATE_URL не задан.'
        lead.save(update_fields=['status', 'error_text', 'updated_at'])
        return

    # U-ON: в доке _format обязателен; без Accept: application/json некоторые инстансы отвечают 406 Not Acceptable.
    headers = {
        'Accept': 'application/json',
    }

    try:
        resp = requests.post(
            url,
            data=request_data,
            params={'_format': 'json'},
            headers=headers,
            timeout=UON_TIMEOUT,
        )
        resp.raise_for_status()
        payload = resp.json()
        lead.status = UonLead.Status.SUCCESS
        lead.response_json = payload
        lead.error_text = ''
        lead.save(update_fields=['status', 'response_json', 'error_text', 'updated_at'])
    except Exception as e:
        lead.status = UonLead.Status.FAILED
        lead.error_text = str(e)
        lead.save(update_fields=['status', 'error_text', 'updated_at'])
        return

    try:
        _sync_uon_client_id_from_create_response(lead.user, payload)
    except Exception:
        pass


def _create_uon_lead_once(*, user: User, order, source: str = '') -> None:
    """
    Создаёт лид в U-ON для заказа, строго один раз на один order.

    Идемпотентность обеспечивается UniqueConstraint (order_content_type, order_object_id).
    Ошибка U-ON не должна ломать создание заявки: сохраняем статус FAILED и продолжаем.
    """
    ct = ContentType.objects.get_for_model(order.__class__)
    resolved_source, u_name, u_phone, u_email, request_data = _collect_uon_lead_payload(
        user=user, order=order, source=source,
    )

    if not u_phone or not u_email:
        try:
            UonLead.objects.create(
                order_content_type=ct,
                order_object_id=order.pk,
                user=user,
                source=resolved_source,
                u_name=u_name,
                u_phone=u_phone,
                status=UonLead.Status.FAILED,
                request_json=request_data,
                error_text=_uon_missing_contact_error_text(u_phone, u_email),
            )
        except IntegrityError:
            pass
        return

    try:
        lead, created = UonLead.objects.get_or_create(
            order_content_type=ct,
            order_object_id=order.pk,
            defaults={
                'user': user,
                'source': resolved_source,
                'u_name': u_name,
                'u_phone': u_phone,
                'status': UonLead.Status.PENDING,
                'request_json': request_data,
            },
        )
    except IntegrityError:
        return

    if not created:
        return

    _post_uon_lead_create(lead, request_data)


def retry_uon_lead_if_failed(*, user: User, order) -> None:
    """
    Повторная отправка лида в U-ON после PATCH заявки, если первая попытка была с ошибкой
    (нет контактов, сбой API и т.п.). При отсутствии записи UonLead — то же поведение, что при создании заявки.
    """
    ct = ContentType.objects.get_for_model(order.__class__)
    resolved_source, u_name, u_phone, u_email, request_data = _collect_uon_lead_payload(
        user=user, order=order, source='',
    )

    try:
        lead = UonLead.objects.get(order_content_type=ct, order_object_id=order.pk)
    except UonLead.DoesNotExist:
        _create_uon_lead_once(user=user, order=order, source=resolved_source)
        return

    if lead.status == UonLead.Status.SUCCESS:
        return

    if lead.status != UonLead.Status.FAILED:
        return

    lead.user = user
    lead.source = resolved_source
    lead.u_name = u_name
    lead.u_phone = u_phone
    lead.request_json = request_data

    if not u_phone or not u_email:
        lead.status = UonLead.Status.FAILED
        lead.error_text = _uon_missing_contact_error_text(u_phone, u_email)
        lead.save(update_fields=[
            'user', 'source', 'u_name', 'u_phone', 'request_json',
            'status', 'error_text', 'updated_at',
        ])
        return

    lead.status = UonLead.Status.PENDING
    lead.error_text = ''
    lead.save(update_fields=[
        'user', 'source', 'u_name', 'u_phone', 'request_json',
        'status', 'error_text', 'updated_at',
    ])
    _post_uon_lead_create(lead, request_data)


def _save_debug_responses(tour_id: int, tour_data: Any, flights_data: Any) -> None:
    """Сохраняет tour_data и flights_data в JSON-файлы в debug_responses/ (рядом с manage.py)."""
    try:
        DEBUG_RESPONSES_DIR.mkdir(parents=True, exist_ok=True)
        prefix = DEBUG_RESPONSES_DIR / f'order_tour_{tour_id}'
        for name, data in (('tour_data', tour_data), ('flights_data', flights_data)):
            path = Path(f'{prefix}_{name}.json')
            path.write_text(
                json.dumps(data, ensure_ascii=False, indent=2, default=str),
                encoding='utf-8',
            )
    except Exception:
        pass


def _parse_date(value: Any) -> Optional[datetime]:
    """Парсит дату/время из ответа API (строка ISO, dd.mm.yyyy или дата)."""
    if value is None:
        return None
    if isinstance(value, datetime):
        return value
    if not isinstance(value, str) or not value.strip():
        return None
    s = value.strip()
    # Форматы с разделителем точкой (dd.mm.yyyy, возможно с временем dd.mm.yyyy HH:MM)
    for fmt in ('%d.%m.%Y %H:%M:%S', '%d.%m.%Y %H:%M', '%d.%m.%Y'):
        try:
            return datetime.strptime(s[:19], fmt)
        except ValueError:
            continue
    # ISO и YYYY-MM-DD
    for fmt in ('%Y-%m-%dT%H:%M:%S', '%Y-%m-%dT%H:%M:%S.%f', '%Y-%m-%d %H:%M:%S', '%Y-%m-%d'):
        try:
            return datetime.strptime(s[:26].rstrip('Z'), fmt)
        except ValueError:
            continue
    try:
        return datetime.strptime(s[:10], '%Y-%m-%d')
    except ValueError:
        return None


def _parse_date_only(value: Any):
    """Парсит только дату (для date_departure, date_return, TourOrderDetail.date)."""
    dt = _parse_date(value)
    return dt.date() if dt else None


def _flight_price_value(price: Any) -> tuple:
    """Из объекта price/fuelCharge API возвращает (value, currency)."""
    if not isinstance(price, dict):
        return None, 'RUB'
    val = price.get('value')
    cur = (price.get('currency') or 'RUB')[:10]
    try:
        return int(val), cur
    except (TypeError, ValueError):
        return None, cur


def _collect_hotel_pictures(client: TourvisorClient, tour_data: Dict[str, Any]) -> list:
    """
    Получить список URL фотографий отеля из запроса детального по отелю (Hotel.images).
    При ошибке или отсутствии данных возвращает пустой список или одно фото из tour_data.picture.
    """
    hotel_id = None
    hotel_ref = tour_data.get('hotel')
    if isinstance(hotel_ref, dict):
        hotel_id = hotel_ref.get('id')
    if hotel_id is None and isinstance(tour_data.get('hotelId'), (int, type(None))):
        hotel_id = tour_data.get('hotelId')
    if not hotel_id:
        single = (tour_data.get('picture') or '').strip()
        return [single[:500]] if single else []
    try:
        hotel_detail = client.get_hotel_details(hotel_id=int(hotel_id))
    except Exception:
        single = (tour_data.get('picture') or '').strip()
        return [single[:500]] if single else []
    if isinstance(hotel_detail, list) and hotel_detail:
        hotel_detail = hotel_detail[0]
    if not isinstance(hotel_detail, dict):
        single = (tour_data.get('picture') or '').strip()
        return [single[:500]] if single else []
    images = hotel_detail.get('images')
    if not isinstance(images, list):
        single = (tour_data.get('picture') or '').strip()
        return [single[:500]] if single else []
    result = []
    for url in images:
        if isinstance(url, str) and url.strip():
            result.append(url.strip()[:500])
    if not result:
        single = (tour_data.get('picture') or '').strip()
        if single:
            result.append(single[:500])
    return result


def _visited_countries_from_tour_data(tour_data: dict) -> list:
    """
    Страна назначения тура из ответа Tourvisor: hotel.country.name (одна строка в массиве).
    """
    if not isinstance(tour_data, dict):
        return []
    hotel = tour_data.get('hotel') or {}
    if not isinstance(hotel, dict):
        return []
    country = hotel.get('country') or {}
    if isinstance(country, dict):
        name = (country.get('name') or '').strip()
        return [name] if name else []
    if isinstance(country, str) and country.strip():
        return [country.strip()]
    return []


def _visited_countries_from_cruise_points(cruise: dict) -> list:
    """
    Уникальные countryName по порядку следования из cruise.pointsInRoute (Infoflot).
    """
    if not isinstance(cruise, dict):
        return []
    points = cruise.get('pointsInRoute')
    if not isinstance(points, list):
        return []
    out = []
    for p in points:
        if not isinstance(p, dict):
            continue
        raw = p.get('countryName')
        if raw is None:
            continue
        name = str(raw).strip()
        if not name:
            continue
        if name not in out:
            out.append(name)
    return out


def create_tour_order_from_tour_id(
    user: User,
    tour_id: int,
    currency: str = 'RUB',
) -> TourOrder:
    """
    Создаёт заявку на тур по tour_id: запрашивает данные тура и перелётов в Tourvisor,
    создаёт TourOrder, TourOrderDetail и один TourOrderFlight с сегментами (обратный перелёт).

    Фото отеля берутся из запроса детального по отелю (Hotel.images). Участники и плательщик не создаются.
    """
    client = TourvisorClient()
    tour_data = client.get_tour_detail(tour_id=tour_id, currency=currency)
    flights_data = client.get_tour_flights(tour_id=tour_id, currency=currency)

    # Сохранение ответов API локально для отладки (ключи дат и т.д.)
    _save_debug_responses(tour_id, tour_data, flights_data)

    if not isinstance(tour_data, dict):
        raise ValueError('Некорректный ответ API тура')

    hotel_pictures = _collect_hotel_pictures(client, tour_data)

    # Один заказ на тур
    date_dep = _parse_date_only(tour_data.get('date') or tour_data.get('dateDeparture'))
    nights_val = tour_data.get('nights') if isinstance(tour_data.get('nights'), int) else None
    if date_dep and nights_val is not None:
        date_ret = date_dep + timedelta(days=nights_val)
    else:
        date_ret = _parse_date_only(tour_data.get('dateReturn'))
    visited_countries = _visited_countries_from_tour_data(tour_data)
    order = TourOrder.objects.create(
        user=user,
        tour_id=tour_id,
        currency=(currency or 'RUB')[:10],
        date_departure=date_dep,
        date_return=date_ret,
        visited_countries=visited_countries,
    )

    # Данные тура (TourOutput)
    tour_identifier = str(tour_data.get('id') or tour_id)[:50]
    operator_obj = tour_data.get('operator') or {}
    hotel_obj = tour_data.get('hotel') or {}
    region_obj = hotel_obj.get('region') or {}
    sub_region_obj = hotel_obj.get('subRegion') or {}
    detail = TourOrderDetail.objects.create(
        tour_order=order,
        tour_identifier=tour_identifier,
        name=(tour_data.get('name') or '')[:500],
        currency=(tour_data.get('currency') or currency or 'RUB')[:10],
        date=_parse_date_only(tour_data.get('date')),
        adults=tour_data.get('adults') if isinstance(tour_data.get('adults'), int) else None,
        childs=tour_data.get('childs') if isinstance(tour_data.get('childs'), int) else None,
        flight_nights=tour_data.get('flightNights') or tour_data.get('flight_nights'),
        flight_place=tour_data.get('flightPlace') or tour_data.get('flight_place'),
        hotel_place=tour_data.get('hotelPlace') or tour_data.get('hotel_place'),
        fuel_charge=tour_data.get('fuelCharge') if isinstance(tour_data.get('fuelCharge'), (int, type(None))) else tour_data.get('fuel_charge'),
        price=tour_data.get('price') if isinstance(tour_data.get('price'), (int, type(None))) else tour_data.get('price'),
        nights=tour_data.get('nights') if isinstance(tour_data.get('nights'), (int, type(None))) else None,
        placement=(tour_data.get('placement') or '')[:200],
        room_type=(tour_data.get('roomType') or tour_data.get('room_type') or '')[:200],
        is_charter=bool(tour_data.get('isCharter', tour_data.get('is_charter', False))),
        is_promo=bool(tour_data.get('isPromo', tour_data.get('is_promo', False))),
        pictures=hotel_pictures,
        hotel_description=(tour_data.get('hotelDescription') or tour_data.get('hotel_description') or '')[:500],
        operator_name=(operator_obj.get('name') or '')[:500],
        hotel_name=(hotel_obj.get('name') or '')[:500],
        hotel_region_name=(region_obj.get('name') or '')[:200],
        hotel_sub_region_name=(sub_region_obj.get('name') or '')[:200],
        hotel_rating=hotel_obj.get('rating') if isinstance(hotel_obj.get('rating'), (int, float)) else None,
        departure=tour_data.get('departure') if isinstance(tour_data.get('departure'), (dict, type(None))) else None,
        hotel=tour_data.get('hotel') if isinstance(tour_data.get('hotel'), (dict, type(None))) else None,
        meal=tour_data.get('meal') if isinstance(tour_data.get('meal'), (dict, type(None))) else None,
        operator=tour_data.get('operator') if isinstance(tour_data.get('operator'), (dict, type(None))) else None,
    )

    # Один вариант перелёта: первый из списка или с isDefault
    flights_list = flights_data.get('flights') if isinstance(flights_data, dict) else []
    if isinstance(flights_list, list) and flights_list:
        flight_row = None
        for f in flights_list:
            if isinstance(f, dict) and f.get('isDefault'):
                flight_row = f
                break
        if flight_row is None:
            flight_row = flights_list[0] if isinstance(flights_list[0], dict) else None

        if flight_row:
            date_forward = _parse_date(flight_row.get('dateForward'))
            date_backward = _parse_date(flight_row.get('dateBackward'))

            price_val, price_cur = _flight_price_value(flight_row.get('price'))
            fuel_val, fuel_cur = _flight_price_value(flight_row.get('fuelCharge') or flight_row.get('fuel_charge'))

            tour_flight = TourOrderFlight.objects.create(
                tour_order=order,
                position=0,
                date_forward=date_forward,
                date_backward=date_backward,
                is_default=bool(flight_row.get('isDefault', flight_row.get('is_default', False))),
                price_value=price_val,
                price_currency=(price_cur or 'RUB')[:10],
                fuel_charge_value=fuel_val,
                fuel_charge_currency=(fuel_cur or 'RUB')[:10],
            )
            forward = flight_row.get('forward') or []
            if isinstance(forward, list):
                for pos, item in enumerate(forward):
                    if not isinstance(item, dict):
                        continue
                    dep = item.get('departure') or {}
                    arr = item.get('arrival') or {}
                    dep_port = dep.get('port') or {}
                    arr_port = arr.get('port') or {}
                    company = item.get('company') or {}
                    baggage = item.get('baggage')
                    if baggage is not None and not isinstance(baggage, (int, type(None))):
                        baggage = None
                    TourOrderFlightSegment.objects.create(
                        tour_order_flight=tour_flight,
                        position=pos,
                        departure_date=(dep.get('date') or '')[:30],
                        departure_time=(dep.get('time') or '')[:20],
                        arrival_date=(arr.get('date') or '')[:30],
                        arrival_time=(arr.get('time') or '')[:20],
                        departure_place=(dep_port.get('name') or dep_port.get('shortName') or '')[:200],
                        arrival_place=(arr_port.get('name') or arr_port.get('shortName') or '')[:200],
                        flight_number=(item.get('number') or '')[:20],
                        company_name=(company.get('name') or '')[:200],
                        company_logo=(company.get('logo') or company.get('thumb') or '')[:500],
                        baggage=baggage,
                    )
                    break

            backward = flight_row.get('backward') or []
            if isinstance(backward, list):
                for pos, item in enumerate(backward):
                    if not isinstance(item, dict):
                        continue
                    dep = item.get('departure') or {}
                    arr = item.get('arrival') or {}
                    dep_port = dep.get('port') or {}
                    arr_port = arr.get('port') or {}
                    company = item.get('company') or {}
                    baggage = item.get('baggage')
                    if baggage is not None and not isinstance(baggage, (int, type(None))):
                        baggage = None
                    TourOrderFlightSegment.objects.create(
                        tour_order_flight=tour_flight,
                        position=pos,
                        departure_date=(dep.get('date') or '')[:30],
                        departure_time=(dep.get('time') or '')[:20],
                        arrival_date=(arr.get('date') or '')[:30],
                        arrival_time=(arr.get('time') or '')[:20],
                        departure_place=(dep_port.get('name') or dep_port.get('shortName') or '')[:200],
                        arrival_place=(arr_port.get('name') or arr_port.get('shortName') or '')[:200],
                        flight_number=(item.get('number') or '')[:20],
                        company_name=(company.get('name') or '')[:200],
                        company_logo=(company.get('logo') or company.get('thumb') or '')[:500],
                        baggage=baggage,
                    )
                    break

    _create_uon_lead_once(user=user, order=order, source='Заявка тур с сайта Куда.РУ')
    return order


def _infoflot_currency_to_code(value: Any) -> str:
    """
    Infoflot: currency = 1 (RUB), 2 (USD), 3 (EUR). Возвращает строковый код валюты.
    """
    try:
        i = int(value)
    except (TypeError, ValueError):
        return 'RUB'
    return {1: 'RUB', 2: 'USD', 3: 'EUR'}.get(i, 'RUB')


def create_cruise_order_from_cruise_id(
    user: User,
    cruise_id: int,
    currency: str = 'RUB',
) -> CruiseOrder:
    """
    Создаёт заявку на круиз по cruise_id: запрашивает данные круиза в Infoflot,
    создаёт CruiseOrder и CruiseOrderDetail (снимок данных круиза).

    Участники и плательщик не создаются.
    """
    client = InfoflotClient()
    cruise_data = client.get_cruise(cruise_id=cruise_id)

    if not isinstance(cruise_data, dict):
        raise ValueError('Некорректный ответ API круиза')

    # Infoflot возвращает cruise как объект Cruise
    date_start = _parse_date(cruise_data.get('dateStart'))
    date_end = _parse_date(cruise_data.get('dateEnd'))

    # Даты для BaseOrder (DateField)
    visited_countries = _visited_countries_from_cruise_points(cruise_data)
    order = CruiseOrder.objects.create(
        user=user,
        cruise_id=cruise_id,
        currency=(currency or _infoflot_currency_to_code(cruise_data.get('currency')) or 'RUB')[:10],
        date_departure=date_start.date() if date_start else None,
        date_return=date_end.date() if date_end else None,
        visited_countries=visited_countries,
    )

    ship = cruise_data.get('ship') or {}
    CruiseOrderDetail.objects.create(
        cruise_order=order,
        cruise_identifier=str(cruise_data.get('id') or cruise_id)[:50],
        name=(cruise_data.get('name') or '')[:500],
        beautiful_name=(cruise_data.get('beautifulName') or '')[:500],
        route_short=(cruise_data.get('routeShort') or '')[:500],
        date_start=date_start,
        date_end=date_end,
        days=cruise_data.get('days') if isinstance(cruise_data.get('days'), int) else None,
        nights=cruise_data.get('nights') if isinstance(cruise_data.get('nights'), int) else None,
        currency=_infoflot_currency_to_code(cruise_data.get('currency')),
        price=cruise_data.get('min_price_rur')
        if isinstance(cruise_data.get('min_price_rur'), (int, type(None)))
        else cruise_data.get('min_price')
        if isinstance(cruise_data.get('min_price'), (int, type(None)))
        else None,
        ship_name=(ship.get('name') or '')[:500] if isinstance(ship, dict) else '',
        start_city_name=(cruise_data.get('startCityName') or '')[:200],
        include=cruise_data.get('include') or '',
        additional=cruise_data.get('additional') or '',
        important=cruise_data.get('important') or '',
    )

    return order


def _safe_int(val, default=None):
    if val is None:
        return default
    try:
        return int(val)
    except (TypeError, ValueError):
        return default


def _parse_money_int(val, default=0) -> int:
    """
    Итог в рублях из JSON/API: int/float и строки с десятичной точкой.
    Нужен для riverCabinSearchTotal и др.: иначе _safe_int('272651.5') → fallback и лишнее × adultCount.
    """
    if val is None or val == '':
        return default
    try:
        return int(round(float(val)))
    except (TypeError, ValueError):
        return default


def _safe_str(val, max_len=500) -> str:
    return (str(val) if val else '')[:max_len]


def _ship_asset_url(ship: dict, key: str) -> str:
    """
    URL схемы/фото теплохода из Infoflot: ship.scheme как строка,
    либо dict с path, либо ship.files[key].path.
    """
    if not isinstance(ship, dict):
        return ''
    v = ship.get(key)
    if isinstance(v, str) and v.strip():
        return v.strip()[:1000]
    if isinstance(v, dict) and isinstance(v.get('path'), str) and v['path'].strip():
        return v['path'].strip()[:1000]
    files = ship.get('files') or {}
    if isinstance(files, dict):
        fi = files.get(key)
        if isinstance(fi, dict) and isinstance(fi.get('path'), str) and fi['path'].strip():
            return fi['path'].strip()[:1000]
    return ''


def create_cruise_order_from_payload(user, data: dict) -> CruiseOrder:
    """
    Создаёт заявку на круиз из полного payload фронтенда.

    data содержит: cruise, cabin, cabinPrice, ship, adultCount,
    images, timetable, include, shipDescription, shipCabinTypes, cabinsData.
    Все данные уже собраны на фронте — обращения к Infoflot не нужны.
    """
    cruise = data.get('cruise') or {}
    cabin = data.get('cabin') or {}
    cabin_price = data.get('cabinPrice') or {}
    ship = data.get('ship') or {}
    adult_count = _safe_int(data.get('adultCount'), 1)
    images = data.get('images') or []
    timetable = data.get('timetable') or []
    include_html = data.get('include') or cruise.get('include') or ''
    ship_description = data.get('shipDescription') or ''
    ship_cabin_types = data.get('shipCabinTypes') or []
    cabins_data = data.get('cabinsData') or {}

    cruise_id = _safe_int(cruise.get('id'), 0)
    date_start = _parse_date(cruise.get('dateStart'))
    date_end = _parse_date(cruise.get('dateEnd'))
    currency = _infoflot_currency_to_code(cruise.get('currency'))

    prices_obj = cabin_price.get('prices') or {}
    main_bottom = prices_obj.get('main_bottom') or {}
    price_adult_val = _parse_money_int(main_bottom.get('adult'), 0)

    # Морской (SeaCategoriesV2): фронт ставит isSeaPartyTotal; main_bottom.adult = итог на состав.
    # Не требуем cabin.isSea: без него раньше срабатывало price_adult × adultCount (удвоение при 2 взрослых).
    is_sea_party_total = bool(cabin_price.get('isSeaPartyTotal'))
    # Речной: итог из GET /cruises/:id/cabins/search — в riverCabinSearchTotal или в snapshot riverCabinSearch.total.
    # Не опираемся только на флаг isRiverSearchTotal: при потере флага fallback давал price_adult × N,
    # а в каталоге /cabins adult иногда уже «на каюту», отсюда удвоение.
    river_total_raw = cabin_price.get('riverCabinSearchTotal')
    if river_total_raw is None or river_total_raw == '':
        rws = cabin_price.get('riverCabinSearch')
        if isinstance(rws, dict):
            river_total_raw = rws.get('total')
    # Итог из GET /cruises/:id/cabins/search. Не отбрасывать из‑за cabin.isSea: в ответе
    # Infoflot у речной каюты иногда бывает truthy isSea, тогда river_total обнулялся и
    # срабатывало price_adult × adultCount (удвоение, если adult уже «на каюту»).
    river_total = _parse_money_int(river_total_raw, 0)

    if river_total > 0:
        total_price = river_total
    elif is_sea_party_total:
        total_price = price_adult_val
    else:
        total_price = price_adult_val

    visited_countries = _visited_countries_from_cruise_points(cruise)
    order = CruiseOrder.objects.create(
        user=user,
        cruise_id=cruise_id,
        currency=currency[:10],
        date_departure=date_start.date() if date_start else None,
        date_return=date_end.date() if date_end else None,
        visited_countries=visited_countries,
    )

    # --- CruiseOrderDetail ---
    CruiseOrderDetail.objects.create(
        cruise_order=order,
        cruise_identifier=str(cruise_id)[:50],
        name=_safe_str(cruise.get('name')),
        beautiful_name=_safe_str(cruise.get('beautifulName')),
        route=_safe_str(cruise.get('route'), 2000),
        route_short=_safe_str(cruise.get('routeShort')),
        date_start=date_start,
        date_end=date_end,
        days=_safe_int(cruise.get('days')),
        nights=_safe_int(cruise.get('nights')),
        currency=currency,
        min_price=_safe_int(cruise.get('minPrice')),
        min_price_absolute=_safe_int(cruise.get('minPriceAbsolute')),
        start_city_id=_safe_int(cruise.get('startCityId')),
        start_city_name=_safe_str(cruise.get('startCityName'), 200),
        ship_type=_safe_int(cruise.get('shipType')),
        include=include_html,
        additional=cruise.get('additional') or '',
        important=cruise.get('important') or '',
        discounts_text=cruise.get('discountsText') or '',
        one_way=bool(cruise.get('oneWay', False)),
        free_cabins=_safe_int(
            cruise.get('cabinCapacity', {}).get('free') if isinstance(cruise.get('cabinCapacity'), dict) else None
        ),
        ship_name=_safe_str(ship.get('name') or cruise.get('ship', {}).get('name', '') if isinstance(cruise.get('ship'), dict) else '', 500),
        price=total_price or None,
    )

    # --- CruiseOrderShip ---
    CruiseOrderShip.objects.create(
        cruise_order=order,
        ship_id=_safe_int(ship.get('id')),
        name=_safe_str(ship.get('name')),
        url_slug=_safe_str(ship.get('url'), 200),
        stars=_safe_int(ship.get('stars')),
        ship_type=_safe_int(ship.get('type')),
        type_name=_safe_str(ship.get('typeName'), 200),
        operator_id=_safe_str(ship.get('operatorId'), 50),
        operator_name=_safe_str(ship.get('operatorName')),
        captain=_safe_str(ship.get('captain'), 300),
        cruise_director=_safe_str(ship.get('cruiseDirector'), 300),
        description=ship_description or ship.get('descriptionBig') or '',
        services_html=ship.get('servicesOnBoard') or '',
        scheme_url=_ship_asset_url(ship, 'scheme'),
        photo_url=_ship_asset_url(ship, 'photo'),
        passengers=_safe_int(ship.get('passengers')),
        length_m=ship.get('length') if isinstance(ship.get('length'), (int, float)) else None,
        width_m=ship.get('width') if isinstance(ship.get('width'), (int, float)) else None,
    )

    # --- CruiseOrderTimetableStop ---
    for pos, stop in enumerate(timetable):
        if not isinstance(stop, dict):
            continue
        city = stop.get('city') or {}
        if not isinstance(city, dict):
            city = {}
        CruiseOrderTimetableStop.objects.create(
            cruise_order=order,
            position=pos,
            date_arrival=_parse_date(stop.get('dateArrival')),
            date_departure=_parse_date(stop.get('dateDeparture')),
            place=_safe_str(city.get('name') or stop.get('place'), 300),
            city_id=_safe_int(city.get('id')),
            city_name=_safe_str(city.get('name'), 300),
            city_name_en=_safe_str(city.get('nameEn'), 300),
            port=_safe_int(stop.get('port')),
            description=stop.get('description') or '',
        )

    # --- CruiseOrderImage ---
    for pos, url in enumerate(images):
        if not isinstance(url, str) or not url.strip():
            continue
        CruiseOrderImage.objects.create(
            cruise_order=order,
            position=pos,
            url=url.strip()[:1000],
        )

    # --- CruiseOrderShipCabinType + CruiseOrderShipCabinTypePhoto ---
    prices_map = cabins_data.get('prices') or {}
    for pos, ct in enumerate(ship_cabin_types):
        if not isinstance(ct, dict):
            continue
        type_id = _safe_int(ct.get('id'), 0)
        price_data = prices_map.get(str(type_id)) or prices_map.get(type_id) or {}
        if not isinstance(price_data, dict):
            price_data = {}
        pd_prices = price_data.get('prices') or {}
        if not isinstance(pd_prices, dict):
            pd_prices = {}
        pd_main = pd_prices.get('main_bottom') or {}
        cabin_type_obj = CruiseOrderShipCabinType.objects.create(
            cruise_order=order,
            type_id=type_id,
            name=_safe_str(ct.get('name'), 300),
            description=ct.get('description') or '',
            position=pos,
            is_eco=bool(ct.get('isEco', False)),
            price_default=_safe_int(pd_main.get('default')),
            price_adult=_safe_int(pd_main.get('adult')),
            infoflot_bonus=_safe_int(price_data.get('infoflotBonus')),
        )
        photos = ct.get('photos') or []
        for photo_pos, photo in enumerate(photos):
            photo_url = photo if isinstance(photo, str) else (photo.get('filename') if isinstance(photo, dict) else '')
            if photo_url:
                CruiseOrderShipCabinTypePhoto.objects.create(
                    cabin_type=cabin_type_obj,
                    position=photo_pos,
                    url=photo_url[:1000],
                )

    # --- CruiseOrderSelectedCabin ---
    cp_prices = cabin_price.get('prices') or {}
    cp_main = cp_prices.get('main_bottom') or {}
    selected = CruiseOrderSelectedCabin.objects.create(
        cruise_order=order,
        adult_count=adult_count,
        cabin_name=_safe_str(cabin.get('name'), 50),
        cabin_type_id=_safe_int(cabin.get('type_id')),
        deck_name=_safe_str(cabin.get('deck_name') or cabin.get('deck'), 200),
        deck_id=_safe_int(cabin.get('deck_id')),
        main_places=_safe_int(cabin.get('main_places'), 0),
        additional_places=_safe_int(cabin.get('additional_places'), 0),
        cabin_type_name=_safe_str(
            cabin_price.get('name') or cabin_price.get('type_name'),
            300,
        ),
        cabin_type_description=(
            cabin_price.get('description')
            or cabin_price.get('type_description')
            or ''
        ),
        cabin_type_position=_safe_int(cabin_price.get('position')),
        price_default=_safe_int(cp_main.get('default')),
        price_adult=_safe_int(cp_main.get('adult')),
        price_default_rub=_safe_int(cp_main.get('defaultRub')),
        price_default_eur=cp_main.get('defaultEur') if isinstance(cp_main.get('defaultEur'), (int, float)) else None,
        price_default_usd=cp_main.get('defaultUsd') if isinstance(cp_main.get('defaultUsd'), (int, float)) else None,
        price_default_byn=cp_main.get('defaultByn') if isinstance(cp_main.get('defaultByn'), (int, float)) else None,
        price_adult_rub=_safe_int(cp_main.get('adultRub')),
        price_adult_eur=cp_main.get('adultEur') if isinstance(cp_main.get('adultEur'), (int, float)) else None,
        price_adult_usd=cp_main.get('adultUsd') if isinstance(cp_main.get('adultUsd'), (int, float)) else None,
        price_adult_byn=cp_main.get('adultByn') if isinstance(cp_main.get('adultByn'), (int, float)) else None,
        infoflot_bonus=_safe_int(cabin_price.get('infoflotBonus')),
    )

    # --- CruiseOrderCabinService ---
    services = cabin_price.get('services') or []
    for srv in services:
        if not isinstance(srv, dict):
            continue
        CruiseOrderCabinService.objects.create(
            selected_cabin=selected,
            service_id=_safe_str(srv.get('id'), 50),
            name=_safe_str(srv.get('name')),
            icon=_safe_str(srv.get('icon'), 1000),
            description=srv.get('description') or '',
            priority=_safe_int(srv.get('priority'), 0),
        )

    _create_uon_lead_once(user=user, order=order, source='Заявка круиз с сайта Куда.РУ')
    return order
