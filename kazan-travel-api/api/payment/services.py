"""
Сервис взаимодействия с платёжным шлюзом Альфа-банка (одностадийная схема).

- register_payment: создаёт Payment, регистрирует заказ в шлюзе, возвращает Payment.
- check_payment_status: запрашивает статус в шлюзе, обновляет Payment и TourOrder.
"""
import logging

import requests
from django.conf import settings
from django.db import transaction

from .models import Payment

from order.models import TourOrder

logger = logging.getLogger(__name__)

REGISTER_URL = getattr(
    settings,
    'PAYMENT_REGISTER_URL',
    'https://pay.alfabank.ru/payment/rest/register.do',
)
STATUS_URL = getattr(
    settings,
    'PAYMENT_STATUS_URL',
    'https://pay.alfabank.ru/payment/rest/getOrderStatusExtended.do',
)
GATEWAY_TIMEOUT = 15


def _get_credentials() -> dict:
    """Возвращает userName/password из settings (которые читают .env)."""
    return {
        'userName': settings.PAYMENT_GATEWAY_USERNAME,
        'password': settings.PAYMENT_GATEWAY_PASSWORD,
    }


def register_payment(order, amount: int, return_url: str) -> Payment:
    """
    Регистрирует заказ в платёжном шлюзе и создаёт запись Payment.

    Args:
        order: экземпляр заказа (TourOrder, CruiseOrder и т.п.).
        amount: сумма в копейках.
        return_url: URL, на который шлюз редиректит после оплаты.

    Returns:
        Payment с заполненными gateway_order_id и form_url.

    Raises:
        ValueError: если шлюз вернул ошибку при регистрации.
        requests.RequestException: при проблемах с сетью.
    """
    payment = Payment(amount=amount)
    # Заполняем универсальную ссылку на заказ
    payment.order = order
    # Backward-compat для туров
    if isinstance(order, TourOrder):
        payment.tour_order = order

    params = {
        **_get_credentials(),
        'orderNumber': str(payment.order_number),
        'amount': 100, #amount,
        'returnUrl': return_url,
    }
    resp = requests.post(REGISTER_URL, params=params, timeout=GATEWAY_TIMEOUT)
    resp.raise_for_status()
    data = resp.json()

    logger.info(
        'register.do response for order_number=%s: %s',
        payment.order_number,
        data,
    )

    error_code = data.get('errorCode') or data.get('ErrorCode') or ''
    error_message = data.get('errorMessage') or data.get('ErrorMessage') or ''

    if error_code and str(error_code) != '0':
        payment.gateway_error_code = str(error_code)
        payment.gateway_error_message = error_message
        payment.save()
        raise ValueError(
            f'Ошибка регистрации в шлюзе: [{error_code}] {error_message}'
        )

    payment.gateway_order_id = data.get('orderId', '')
    payment.form_url = data.get('formUrl', '')
    payment.save()

    # Обновим статус заказа (если поддерживает поле status)
    try:
        order.status = 'unpayed'
        order.save(update_fields=['status', 'updated_at'])
    except Exception:
        pass

    return payment


def check_payment_status(payment: Payment) -> Payment:
    """
    Запрашивает расширенный статус заказа в шлюзе и обновляет Payment + заказ.

    Args:
        payment: экземпляр Payment с заполненным gateway_order_id.

    Returns:
        Обновлённый Payment.

    Raises:
        ValueError: если gateway_order_id пуст.
        requests.RequestException: при проблемах с сетью.
    """
    if not payment.gateway_order_id:
        raise ValueError('Нет gateway_order_id — оплата не была зарегистрирована в шлюзе.')

    params = {
        **_get_credentials(),
        'orderId': payment.gateway_order_id,
    }

    resp = requests.post(STATUS_URL, params=params, timeout=GATEWAY_TIMEOUT)
    resp.raise_for_status()
    data = resp.json()

    logger.info(
        'getOrderStatusExtended.do response for gateway_order_id=%s: %s',
        payment.gateway_order_id,
        data,
    )

    error_code = data.get('errorCode') or data.get('ErrorCode') or ''
    error_message = data.get('errorMessage') or data.get('ErrorMessage') or ''
    order_status = data.get('orderStatus') if 'orderStatus' in data else data.get('OrderStatus')

    with transaction.atomic():
        payment.gateway_error_code = str(error_code) if error_code else ''
        payment.gateway_error_message = error_message

        if order_status is not None:
            payment.gateway_status = int(order_status)

        payment.save()

        new_order_status = Payment.GATEWAY_STATUS_TO_ORDER_STATUS.get(
            payment.gateway_status
        )
        if new_order_status:
            order_obj = payment.order or payment.tour_order
            if order_obj is not None:
                order_obj.status = new_order_status
                order_obj.save(update_fields=['status', 'updated_at'])

    return payment
