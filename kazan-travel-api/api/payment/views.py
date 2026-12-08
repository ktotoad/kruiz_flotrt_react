"""
API-представления приложения payment.

- CreatePaymentView: POST — создать оплату (зарегистрировать в шлюзе), вернуть formUrl.
- PaymentStatusView: GET — проверить статус оплаты в шлюзе, обновить Payment и TourOrder.
- TestPaymentView: POST — создать тестовый заказ и платёж на 1 ₽ для проверки интеграции.
"""
import logging

import requests
from decimal import Decimal, ROUND_HALF_UP
from django.db import transaction
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from django.contrib.contenttypes.models import ContentType
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt

from order.checkout_access import get_cruise_order_for_request, get_tour_order_for_request
from order.models import TourOrder, TourOrderDetail, CruiseOrder
from .models import Payment
from .serializers import CreatePaymentSerializer, PaymentSerializer
from .services import register_payment, check_payment_status

logger = logging.getLogger(__name__)

TEST_AMOUNT_KOPECKS = 100  # 1 рубль


def _order_accessible_for_payment(request, order):
    """Владелец по сессии или гость с token / X-Checkout-Token в запросе."""
    if request.user.is_authenticated and order.user_id == request.user.pk:
        return True
    if isinstance(order, TourOrder):
        return get_tour_order_for_request(request, order.pk) is not None
    if isinstance(order, CruiseOrder):
        return get_cruise_order_for_request(request, order.pk) is not None
    return False


@method_decorator(csrf_exempt, name='dispatch')
class CreatePaymentView(APIView):
    """
    POST /api/payment/create/

    Создаёт запись Payment, регистрирует заказ в платёжном шлюзе.
    Сумма к оплате и return_url берутся из заказа (calculate_payment, get_payment_success_link).
    Возвращает Payment c form_url для редиректа на платёжную форму.

    Body: { "tour_order_id": int } или { "cruise_order_id": int }, опционально checkout_token для гостя.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = CreatePaymentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        order = None
        if data.get('tour_order_id'):
            try:
                order = TourOrder.objects.select_related('detail').get(
                    pk=data['tour_order_id'],
                )
            except TourOrder.DoesNotExist:
                order = None
            if order is not None and not _order_accessible_for_payment(request, order):
                order = None
        elif data.get('cruise_order_id'):
            try:
                order = CruiseOrder.objects.select_related('detail').get(
                    pk=data['cruise_order_id'],
                )
            except CruiseOrder.DoesNotExist:
                order = None
            if order is not None and not _order_accessible_for_payment(request, order):
                order = None

        if order is None:
            return Response(
                {'error': 'Заявка не найдена.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        amount_rub = order.calculate_payment()
        if amount_rub is None or amount_rub <= 0:
            return Response(
                {'error': 'Сумма к оплате не определена или равна нулю.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # В БД цены хранятся в рублях, шлюз ожидает сумму в копейках.
        amount = int((Decimal(str(amount_rub)) * Decimal('100')).quantize(Decimal('1'), rounding=ROUND_HALF_UP))
        if amount < 1:
            return Response(
                {'error': 'Сумма к оплате не определена или равна нулю.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return_url = request.build_absolute_uri(order.get_payment_success_link())

        try:
            payment = register_payment(
                order=order,
                amount=amount,
                return_url=return_url,
            )
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except requests.RequestException as e:
            logger.exception('Ошибка связи с платёжным шлюзом: %s', e)
            return Response(
                {'error': 'Платёжный шлюз недоступен. Попробуйте позже.'},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        return Response(
            PaymentSerializer(payment).data,
            status=status.HTTP_201_CREATED,
        )


class PaymentStatusView(APIView):
    """
    GET /api/payment/<int:pk>/status/

    Запрашивает расширенный статус в шлюзе, обновляет Payment.gateway_status
    и (при необходимости) TourOrder.status.
    Возвращает актуальный Payment.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            payment = Payment.objects.select_related('tour_order').get(pk=pk)
        except Payment.DoesNotExist:
            return Response(
                {'error': 'Оплата не найдена.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        order_obj = payment.order or payment.tour_order
        if order_obj is None or getattr(order_obj, 'user_id', None) != request.user.id:
            return Response(
                {'error': 'Оплата не найдена.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        try:
            payment = check_payment_status(payment)
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except requests.RequestException as e:
            logger.exception('Ошибка связи с платёжным шлюзом: %s', e)
            return Response(
                {'error': 'Платёжный шлюз недоступен. Попробуйте позже.'},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        return Response(PaymentSerializer(payment).data)


class TestPaymentView(APIView):
    """
    POST /api/payment/testpayment/

    Создаёт тестовый заказ в системе и регистрирует платёж на 1 ₽ в шлюзе.
    Заказ сохраняется с уникальным id. Возвращает Payment с form_url для редиректа.
    Используется для проверки платёжной интеграции без оформления реального тура.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        with transaction.atomic():
            tour_order = TourOrder.objects.create(
                user=request.user,
                tour_id=0,
                status=TourOrder.Status.REQUEST,
                payment_type=TourOrder.PaymentType.ONLINE,
                currency='RUB',
            )
            TourOrderDetail.objects.create(
                tour_order=tour_order,
                tour_identifier='test',
                name='Тестовый платёж (1 ₽)',
                price=TEST_AMOUNT_KOPECKS,
                fuel_charge=0,
            )

        return_url = request.build_absolute_uri(
            f'/profile/checkout/{tour_order.pk}/final'
        )

        try:
            payment = register_payment(
                tour_order=tour_order,
                amount=TEST_AMOUNT_KOPECKS,
                return_url=return_url,
            )
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except requests.RequestException as e:
            logger.exception('Ошибка связи с платёжным шлюзом: %s', e)
            return Response(
                {'error': 'Платёжный шлюз недоступен. Попробуйте позже.'},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        return Response(
            PaymentSerializer(payment).data,
            status=status.HTTP_201_CREATED,
        )


class OrderPaymentStatusView(APIView):
    """
    GET /api/payment/order/<int:order_id>/check-status/

    Находит последний платёж по заказу (TourOrder или CruiseOrder по order_id),
    запрашивает статус в шлюзе, обновляет Payment и заказ. Без тела ответа (204).
    Для гостя: query checkout_token или заголовок X-Checkout-Token.
    """
    permission_classes = [AllowAny]

    def get(self, request, order_id):
        oid = int(order_id)
        tour_order = TourOrder.objects.filter(pk=oid).first()
        if tour_order:
            if get_tour_order_for_request(request, oid) is None:
                return Response(status=status.HTTP_204_NO_CONTENT)
            payment = (
                Payment.objects.filter(tour_order_id=oid)
                .order_by('-created_at')
                .first()
            )
        else:
            cruise = CruiseOrder.objects.filter(pk=oid).first()
            if cruise is None:
                return Response(status=status.HTTP_204_NO_CONTENT)
            if get_cruise_order_for_request(request, oid) is None:
                return Response(status=status.HTTP_204_NO_CONTENT)
            ct = ContentType.objects.get_for_model(CruiseOrder)
            payment = (
                Payment.objects.filter(
                    order_content_type=ct,
                    order_object_id=oid,
                )
                .order_by('-created_at')
                .first()
            )

        if not payment:
            return Response(status=status.HTTP_204_NO_CONTENT)

        try:
            check_payment_status(payment)
        except (ValueError, requests.RequestException):
            pass
        return Response(status=status.HTTP_204_NO_CONTENT)
