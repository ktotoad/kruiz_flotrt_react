"""
Представления приложения order — создание и просмотр заявок на тур.

Логика создания: первый запрос — только tour_id (и опционально currency).
По tour_id запрашиваются данные тура и перелётов в Tourvisor; создаётся заявка
с заполненными detail и flight_item; участники и плательщик остаются пустыми.
"""
import requests

from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from django.contrib.contenttypes.models import ContentType
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt

from .models import (
    TourOrder,
    OrderPayer,
    OrderTraveler,
    CruiseOrder,
    CheckoutService,
)
from .serializers import (
    TourOrderCreateInputSerializer,
    TourOrderSerializer,
    TourOrderPatchSerializer,
    CruiseOrderCreateInputSerializer,
    CruiseOrderSerializer,
    CruiseOrderPatchSerializer,
)
from .services import (
    create_tour_order_from_tour_id,
    create_cruise_order_from_payload,
    process_uon_file_webhook,
    retry_uon_lead_if_failed,
)
from .checkout_access import (
    actor_for_order_update,
    get_cruise_order_for_request,
    get_tour_order_for_request,
    sign_checkout_access,
)
from .guest import is_guest_account, resolve_order_user, sync_guest_profile_phone_from_payer
from .passport_requirements import trip_requires_foreign_passport


@method_decorator(csrf_exempt, name='dispatch')
class PassportRequirementsCheckView(APIView):
    """
    POST: проверка, нужен ли загранпаспорт по списку стран/направлений поездки.

    Тело: { "countries": ["Турция", "Россия", ...] }.
    Ответ: requires_foreign_passport (bool), needs_foreign_passport_display («Да»/«Нет»).
    Если хотя бы одна страна по справочнику требует загран — True.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        raw = request.data.get('countries')
        if raw is None:
            return Response(
                {'error': 'Передайте countries — массив строк (страны/направления).'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not isinstance(raw, list):
            return Response(
                {'error': 'countries должен быть массивом.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        countries = [str(c).strip() for c in raw if c is not None and str(c).strip()]
        need = trip_requires_foreign_passport(countries)
        return Response({
            'requires_foreign_passport': need,
            'needs_foreign_passport_display': 'Да' if need else 'Нет',
            'countries_checked': countries,
        })


class CheckoutServiceListView(APIView):
    """
    GET: список активных доп. услуг оформления (для шага «Услуги»).
    Формат ответа совпадает с фронтом: id (=code), title, subtitle, list, desc, price, priceNumber, img.
    """
    permission_classes = [AllowAny]

    def get(self, request):
        qs = CheckoutService.objects.filter(is_active=True).order_by('position', 'pk')
        data = [
            {
                'id': s.code,
                'title': s.title,
                'subtitle': s.subtitle or '',
                'list': s.list_items if isinstance(s.list_items, list) else [],
                'desc': s.desc or '',
                'price': s.price_display or '',
                'priceNumber': s.price_number,
                'img': s.img or '',
            }
            for s in qs
        ]
        return Response(data)


class TourOrderCreateView(APIView):
    """
    POST: создание заявки на тур по tour_id.

    Тело: { "tour_id": <int>, "currency": "RUB" (опционально) }.
    Данные тура и перелётов подтягиваются из Tourvisor; участники и плательщик пустые.
    Без авторизации создаётся гостевой пользователь и заявка (без входа в сессию);
    в ответе — checkout_access_token для доступа к заявке по ссылке.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = TourOrderCreateInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        tour_id = serializer.validated_data['tour_id']
        currency = serializer.validated_data.get('currency') or 'RUB'
        user = resolve_order_user(request)

        try:
            tour_order = create_tour_order_from_tour_id(
                user=user,
                tour_id=tour_id,
                currency=currency,
            )
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except Exception as e:
            return Response(
                {'error': f'Ошибка при создании заявки: {str(e)}'},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        out = TourOrderSerializer(tour_order)
        data = dict(out.data)
        if is_guest_account(user):
            data['checkout_access_token'] = sign_checkout_access(tour_order.pk, tour_order.user_id)
        else:
            data['checkout_access_token'] = None
        return Response(data, status=status.HTTP_201_CREATED)


class TourOrderListView(APIView):
    """GET: список заявок на туры текущего пользователя (последние сначала)."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = TourOrder.objects.filter(user=request.user).order_by('-created_at')
        serializer = TourOrderSerializer(qs, many=True)
        return Response(serializer.data)


class TourOrderDetailView(APIView):
    """
    GET/PATCH: одна заявка по id.
    Доступ: владелец по сессии ИЛИ гость с валидным token / X-Checkout-Token для этой заявки.
    """
    permission_classes = [AllowAny]

    def _get_order(self, request, pk):
        """Возвращает заявку или None при 404."""
        try:
            pk_int = int(pk)
        except (TypeError, ValueError):
            return None
        return get_tour_order_for_request(request, pk_int)

    def get(self, request, pk):
        order = self._get_order(request, pk)
        if order is None:
            return Response(
                {'error': 'Заявка не найдена'},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = TourOrderSerializer(order)
        return Response(serializer.data)

    def patch(self, request, pk):
        order = self._get_order(request, pk)
        if order is None:
            return Response(
                {'error': 'Заявка не найдена'},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = TourOrderPatchSerializer(
            data=request.data,
            partial=True,
            context={'request': request, 'order': order},
        )
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        actor = actor_for_order_update(request, order)

        if 'payment_type' in data:
            order.payment_type = data['payment_type'] or ''
            order.updated_by = actor
        if 'payer' in data:
            payer_data = data['payer']
            payer, _ = OrderPayer.objects.get_or_create(tour_order=order)
            for key, value in payer_data.items():
                if value is not None and hasattr(payer, key):
                    setattr(payer, key, value)
            payer.save()
            sync_guest_profile_phone_from_payer(order.user, payer_data.get('phone'))
            order.updated_by = actor

        if 'travelers' in data:
            order.travelers.all().delete()
            traveler_fields = [
                'position', 'traveler_type', 'gender',
                'last_name', 'first_name', 'birth_date', 'citizenship',
                'phone', 'email', 'address',
                'passport_series_number', 'passport_issue_date',
                'passport_valid_until', 'passport_issued_by',
            ]
            for i, item in enumerate(data['travelers']):
                kwargs = {'tour_order': order, 'position': item.get('position', i)}
                for field in traveler_fields:
                    if field == 'position':
                        continue
                    if field in item and hasattr(OrderTraveler, field):
                        kwargs[field] = item[field]
                OrderTraveler.objects.create(**kwargs)
            order.updated_by = actor

        if 'selected_services' in data:
            codes = [c for c in data['selected_services'] if c]
            services_qs = CheckoutService.objects.filter(code__in=codes, is_active=True)
            order.selected_services.set(services_qs)
            order.updated_by = actor

        order.save()
        retry_uon_lead_if_failed(user=order.user, order=order)
        out = TourOrderSerializer(order)
        return Response(out.data, status=status.HTTP_200_OK)

    def delete(self, request, pk):
        """DELETE: удалить заявку. Разрешено только владельцу заявки."""
        order = self._get_order(request, pk)
        if order is None:
            return Response(
                {'error': 'Заявка не найдена'},
                status=status.HTTP_404_NOT_FOUND,
            )
        order.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@method_decorator(csrf_exempt, name='dispatch')
class CruiseOrderCreateView(APIView):
    """
    POST: создание заявки на круиз из полного payload фронтенда.

    Тело: { cruise, cabin, cabinPrice, ship, adultCount, images,
            timetable, include, shipDescription, shipCabinTypes, cabinsData }.
    Данные круиза уже собраны на фронте; участники и плательщик пустые.
    Без авторизации — гостевой пользователь и checkout_access_token (без сессии).
    """
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = CruiseOrderCreateInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = resolve_order_user(request)

        try:
            cruise_order = create_cruise_order_from_payload(
                user=user,
                data=serializer.validated_data,
            )
        except ValueError as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except Exception as e:
            return Response(
                {'error': f'Ошибка при создании заявки: {str(e)}'},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        out = CruiseOrderSerializer(cruise_order)
        data = dict(out.data)
        if is_guest_account(user):
            data['checkout_access_token'] = sign_checkout_access(cruise_order.pk, cruise_order.user_id)
        else:
            data['checkout_access_token'] = None
        return Response(data, status=status.HTTP_201_CREATED)


class CruiseOrderListView(APIView):
    """GET: список заявок на круизы текущего пользователя (последние сначала)."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = CruiseOrder.objects.filter(user=request.user).order_by('-created_at')
        serializer = CruiseOrderSerializer(qs, many=True)
        return Response(serializer.data)


@method_decorator(csrf_exempt, name='dispatch')
class CruiseOrderDetailView(APIView):
    """
    GET/PATCH: заявка на круиз.
    Доступ: владелец по сессии ИЛИ гость с token / X-Checkout-Token.
    """
    permission_classes = [AllowAny]

    def _get_order(self, request, pk):
        try:
            pk_int = int(pk)
        except (TypeError, ValueError):
            return None
        return get_cruise_order_for_request(request, pk_int)

    def get(self, request, pk):
        order = self._get_order(request, pk)
        if order is None:
            return Response(
                {'error': 'Заявка не найдена'},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = CruiseOrderSerializer(order)
        return Response(serializer.data)

    def patch(self, request, pk):
        order = self._get_order(request, pk)
        if order is None:
            return Response(
                {'error': 'Заявка не найдена'},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = CruiseOrderPatchSerializer(
            data=request.data,
            partial=True,
            context={'request': request, 'order': order},
        )
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        actor = actor_for_order_update(request, order)

        if 'payment_type' in data:
            order.payment_type = data['payment_type'] or ''
            order.updated_by = actor

        if 'payer' in data:
            payer_data = data['payer']
            ct = ContentType.objects.get_for_model(CruiseOrder)
            payer, _ = OrderPayer.objects.get_or_create(
                content_type=ct,
                object_id=order.pk,
                defaults={},
            )
            for key, value in payer_data.items():
                if value is not None and hasattr(payer, key):
                    setattr(payer, key, value)
            payer.save()
            sync_guest_profile_phone_from_payer(order.user, payer_data.get('phone'))
            order.updated_by = actor

        if 'travelers' in data:
            order.travelers.all().delete()
            traveler_fields = [
                'position', 'traveler_type', 'gender',
                'last_name', 'first_name', 'birth_date', 'citizenship',
                'phone', 'email', 'address',
                'passport_series_number', 'passport_issue_date',
                'passport_valid_until', 'passport_issued_by',
            ]
            ct = ContentType.objects.get_for_model(CruiseOrder)
            for i, item in enumerate(data['travelers']):
                kwargs = {'content_type': ct, 'object_id': order.pk, 'position': item.get('position', i)}
                for field in traveler_fields:
                    if field == 'position':
                        continue
                    if field in item and hasattr(OrderTraveler, field):
                        kwargs[field] = item[field]
                OrderTraveler.objects.create(**kwargs)
            order.updated_by = actor

        if 'selected_services' in data:
            codes = [c for c in data['selected_services'] if c]
            services_qs = CheckoutService.objects.filter(code__in=codes, is_active=True)
            order.selected_services.set(services_qs)
            order.updated_by = actor

        order.save()
        retry_uon_lead_if_failed(user=order.user, order=order)
        out = CruiseOrderSerializer(order)
        return Response(out.data, status=status.HTTP_200_OK)

    def delete(self, request, pk):
        order = self._get_order(request, pk)
        if order is None:
            return Response(
                {'error': 'Заявка не найдена'},
                status=status.HTTP_404_NOT_FOUND,
            )
        order.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


@method_decorator(csrf_exempt, name='dispatch')
class UonWebhookView(APIView):
    """
    POST: вебхук U-ON (type_id=20, прикрепление файла).
    """
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        payload = request.data if isinstance(request.data, dict) else {}
        try:
            result = process_uon_file_webhook(payload)
        except requests.RequestException as e:
            return Response({'ok': False, 'error': str(e)}, status=status.HTTP_502_BAD_GATEWAY)
        except Exception as e:
            return Response({'ok': False, 'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(result, status=status.HTTP_200_OK)
