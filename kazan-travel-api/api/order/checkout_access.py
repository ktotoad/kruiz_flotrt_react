"""
Доступ к заявке гостя без Django-сессии: подписанный токен (order_id + user_id).
Авторизованный владелец заявки по-прежнему обходится сессией.
"""
from django.core.signing import BadSignature, SignatureExpired, TimestampSigner

from .models import CruiseOrder, TourOrder

CHECKOUT_SIGN_SALT = 'kuda.checkout.order'
# Срок жизни ссылки на оформление (дней)
CHECKOUT_TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 90


def sign_checkout_access(order_id: int, user_id: int) -> str:
    """Подпись для передачи на фронт после создания заявки гостем."""
    signer = TimestampSigner(salt=CHECKOUT_SIGN_SALT)
    return signer.sign(f'{order_id}:{user_id}')


def verify_checkout_access(token: str, order_id: int) -> int | None:
    """
    Проверяет токен. Возвращает user_id владельца заявки или None.
    order_id должен совпадать с тем, что в токене.
    """
    if not token or not str(token).strip():
        return None
    signer = TimestampSigner(salt=CHECKOUT_SIGN_SALT)
    try:
        unsigned = signer.unsign(
            token.strip(),
            max_age=CHECKOUT_TOKEN_MAX_AGE_SECONDS,
        )
    except (BadSignature, SignatureExpired):
        return None
    parts = unsigned.split(':')
    if len(parts) != 2:
        return None
    try:
        oid, uid = int(parts[0]), int(parts[1])
    except ValueError:
        return None
    if oid != order_id:
        return None
    return uid


def _normalize_checkout_token(raw):
    if raw is None:
        return None
    s = str(raw).strip()
    return s or None


def _checkout_token_from_request(request):
    """
    Токен гостевого чекаута: query (?token / ?checkout_token), заголовок X-Checkout-Token,
    тело JSON/form (checkout_token / token) — нужно для POST вроде /api/payment/create/.
    """
    if getattr(request, 'query_params', None) is not None:
        token = (
            request.query_params.get('token')
            or request.query_params.get('checkout_token')
            or request.headers.get('X-Checkout-Token')
        )
    else:
        token = (
            request.GET.get('token')
            or request.GET.get('checkout_token')
            or request.headers.get('X-Checkout-Token')
        )
    token = _normalize_checkout_token(token)
    if token:
        return token

    data = getattr(request, 'data', None)
    if data is not None:
        getter = getattr(data, 'get', None)
        if callable(getter):
            token = _normalize_checkout_token(
                getter('checkout_token') or getter('token'),
            )
            if token:
                return token

    if hasattr(request, 'POST'):
        token = _normalize_checkout_token(
            request.POST.get('checkout_token') or request.POST.get('token'),
        )
        if token:
            return token

    return None


def get_tour_order_for_request(request, pk: int):
    """
    Возвращает TourOrder или None.
    Доступ: владелец по сессии ИЛИ гость с валидным токеном для этой заявки.
    """
    from .guest import is_guest_account

    try:
        order = TourOrder.objects.get(pk=pk)
    except TourOrder.DoesNotExist:
        return None

    if request.user.is_authenticated and order.user_id == request.user.pk:
        return order

    owner = order.user
    if owner and is_guest_account(owner):
        token = _checkout_token_from_request(request)
        if not token:
            return None
        uid = verify_checkout_access(token, pk)
        if uid and uid == order.user_id:
            return order
    return None


def get_cruise_order_for_request(request, pk: int):
    from .guest import is_guest_account

    try:
        order = CruiseOrder.objects.get(pk=pk)
    except CruiseOrder.DoesNotExist:
        return None

    if request.user.is_authenticated and order.user_id == request.user.pk:
        return order

    owner = order.user
    if owner and is_guest_account(owner):
        token = _checkout_token_from_request(request)
        if not token:
            return None
        uid = verify_checkout_access(token, pk)
        if uid and uid == order.user_id:
            return order
    return None


def actor_for_order_update(request, order):
    """Кто считается «выполнившим» действие: сессия или владелец заявки (гость)."""
    if request.user.is_authenticated:
        return request.user
    return order.user
