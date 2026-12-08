"""
Сериализаторы приложения order — ввод создания заявки и вывод заявки на тур/круиз.
"""
from rest_framework import serializers

from personal.phone_availability import PHONE_TAKEN_MESSAGE, is_phone_taken_by_other
from personal.serializers import normalize_phone

from .guest import is_guest_account
from .models import (
    TourOrder,
    TourOrderDetail,
    TourOrderFlight,
    OrderPayer,
    OrderTraveler,
    CruiseOrder,
    CruiseOrderDetail,
    CruiseOrderShip,
    CruiseOrderTimetableStop,
    CruiseOrderImage,
    CruiseOrderShipCabinType,
    CruiseOrderSelectedCabin,
    CruiseOrderCabinService,
)


class TourOrderCreateInputSerializer(serializers.Serializer):
    """Входные данные для создания заявки: tour_id и опционально currency."""
    tour_id = serializers.IntegerField(min_value=1, help_text='Идентификатор тура (Tourvisor)')
    currency = serializers.CharField(max_length=10, required=False, default='RUB')


class CruiseOrderCreateInputSerializer(serializers.Serializer):
    """Входные данные для создания заявки на круиз из полного payload фронтенда."""
    cruise = serializers.DictField(required=True, help_text='Объект круиза (Infoflot)')
    cabin = serializers.DictField(required=True, help_text='Выбранная каюта')
    cabinPrice = serializers.DictField(required=True, help_text='Цена выбранной каюты')
    ship = serializers.DictField(required=False, default=dict, help_text='Теплоход')
    adultCount = serializers.IntegerField(required=False, default=1, min_value=1)
    images = serializers.ListField(child=serializers.CharField(), required=False, default=list)
    timetable = serializers.ListField(child=serializers.DictField(), required=False, default=list)
    include = serializers.CharField(required=False, default='', allow_blank=True)
    shipDescription = serializers.CharField(required=False, default='', allow_blank=True)
    shipCabinTypes = serializers.ListField(child=serializers.DictField(), required=False, default=list)
    cabinsData = serializers.DictField(required=False, default=dict)

    def validate_cruise(self, value):
        if not value.get('id'):
            raise serializers.ValidationError('cruise.id обязателен')
        return value

    def validate_cabin(self, value):
        if not value.get('type_id') and not value.get('name'):
            raise serializers.ValidationError('cabin.type_id или cabin.name обязателен')
        return value


class TourOrderFlightSegmentSerializer(serializers.Serializer):
    """Один сегмент перелёта для API (read-only)."""
    position = serializers.IntegerField()
    departure_date = serializers.CharField()
    departure_time = serializers.CharField()
    arrival_date = serializers.CharField()
    arrival_time = serializers.CharField()
    departure_place = serializers.CharField()
    arrival_place = serializers.CharField()
    flight_number = serializers.CharField()
    company_name = serializers.CharField()
    company_logo = serializers.URLField(allow_blank=True)
    baggage = serializers.IntegerField(allow_null=True)


class TourOrderFlightSerializer(serializers.Serializer):
    """Вариант перелёта для API (read-only): даты, цена, сегменты backward."""
    id = serializers.IntegerField(read_only=True)
    position = serializers.IntegerField()
    date_forward = serializers.DateTimeField(allow_null=True)
    date_backward = serializers.DateTimeField(allow_null=True)
    is_default = serializers.BooleanField()
    price = serializers.SerializerMethodField()
    fuel_charge = serializers.SerializerMethodField()
    backward = serializers.SerializerMethodField()

    def get_price(self, obj):
        return obj.price

    def get_fuel_charge(self, obj):
        return obj.fuel_charge

    def get_backward(self, obj):
        segments = obj.segments.order_by('position', 'pk')
        return TourOrderFlightSegmentSerializer(segments, many=True).data


class TourOrderDetailSerializer(serializers.Serializer):
    """Данные тура по заявке (read-only)."""
    tour_identifier = serializers.CharField()
    name = serializers.CharField()
    currency = serializers.CharField()
    date = serializers.DateField(allow_null=True)
    nights = serializers.IntegerField(allow_null=True)
    adults = serializers.IntegerField(allow_null=True)
    childs = serializers.IntegerField(allow_null=True)
    flight_nights = serializers.IntegerField(allow_null=True)
    flight_place = serializers.IntegerField(allow_null=True)
    hotel_place = serializers.IntegerField(allow_null=True)
    price = serializers.IntegerField(allow_null=True)
    fuel_charge = serializers.IntegerField(allow_null=True)
    placement = serializers.CharField()
    room_type = serializers.CharField()
    is_charter = serializers.BooleanField()
    is_promo = serializers.BooleanField()
    pictures = serializers.ListField(
        child=serializers.URLField(allow_blank=True),
        allow_empty=True,
    )
    hotel_description = serializers.CharField()
    operator_name = serializers.CharField()
    hotel_name = serializers.CharField()
    hotel_region_name = serializers.CharField()
    hotel_sub_region_name = serializers.CharField()
    hotel_rating = serializers.FloatField(allow_null=True)
    departure = serializers.JSONField(allow_null=True)
    hotel = serializers.JSONField(allow_null=True)
    meal = serializers.JSONField(allow_null=True)
    operator = serializers.JSONField(allow_null=True)


class CruiseOrderDetailSerializer(serializers.ModelSerializer):
    """Данные круиза по заявке (read-only) — все скалярные поля."""
    class Meta:
        model = CruiseOrderDetail
        exclude = ('id', 'cruise_order', 'created_at', 'updated_at')


class CruiseOrderShipSerializer(serializers.ModelSerializer):
    """Теплоход по заявке (read-only)."""
    class Meta:
        model = CruiseOrderShip
        exclude = ('id', 'cruise_order', 'created_at', 'updated_at')


class CruiseOrderTimetableStopSerializer(serializers.ModelSerializer):
    class Meta:
        model = CruiseOrderTimetableStop
        exclude = ('id', 'cruise_order')


class CruiseOrderCabinServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = CruiseOrderCabinService
        exclude = ('id', 'selected_cabin')


class CruiseOrderSelectedCabinSerializer(serializers.ModelSerializer):
    """Выбранная каюта + цена + кол-во туристов (read-only)."""
    services = CruiseOrderCabinServiceSerializer(many=True, read_only=True)

    class Meta:
        model = CruiseOrderSelectedCabin
        exclude = ('id', 'cruise_order', 'created_at', 'updated_at')


class TourOrderSerializer(serializers.ModelSerializer):
    """Сериализация заявки на тур для ответа API: заказ, detail, flight_item, travelers, payer."""
    detail = serializers.SerializerMethodField()
    flight_item = serializers.SerializerMethodField()
    travelers = serializers.SerializerMethodField()
    payer = serializers.SerializerMethodField()
    selected_services = serializers.SerializerMethodField()

    class Meta:
        model = TourOrder
        fields = (
            'id', 'tour_id', 'currency', 'status', 'payment_type',
            'date_departure', 'date_return',
            'visited_countries',
            'created_at', 'updated_at',
            'detail', 'flight_item', 'travelers', 'payer', 'selected_services',
        )
        read_only_fields = (
            'id', 'tour_id', 'currency', 'status',
            'date_departure', 'date_return',
            'visited_countries',
            'created_at', 'updated_at',
            'detail', 'flight_item', 'travelers', 'payer', 'selected_services',
        )

    def get_detail(self, obj):
        try:
            return TourOrderDetailSerializer(obj.detail).data
        except TourOrderDetail.DoesNotExist:
            return None

    def get_flight_item(self, obj):
        flight = getattr(obj, 'flight_item', None)
        if flight is None:
            return None
        return TourOrderFlightSerializer(flight).data

    def get_travelers(self, obj):
        travelers = obj.travelers.order_by('position', 'pk')
        return [
            {
                'id': t.pk,
                'position': t.position,
                'traveler_type': t.traveler_type or 'adult',
                'gender': t.gender or 'male',
                'last_name': t.last_name,
                'first_name': t.first_name,
                'birth_date': t.birth_date,
                'citizenship': t.citizenship,
                'phone': t.phone,
                'email': t.email,
                'address': getattr(t, 'address', '') or '',
                'passport_series_number': t.passport_series_number,
                'passport_issue_date': t.passport_issue_date,
                'passport_valid_until': t.passport_valid_until,
                'passport_issued_by': t.passport_issued_by,
            }
            for t in travelers
        ]

    def get_payer(self, obj):
        if not hasattr(obj, 'payer') or obj.payer is None:
            return None
        p = obj.payer
        return {
            'last_name': p.last_name,
            'first_name': p.first_name,
            'birth_date': p.birth_date,
            'gender': p.gender,
            'citizenship': p.citizenship,
            'phone': p.phone,
            'email': p.email,
            'address': p.address,
            'passport_series_number': p.passport_series_number,
            'passport_issue_date': p.passport_issue_date,
            'passport_valid_until': p.passport_valid_until,
            'passport_issued_by': p.passport_issued_by,
        }

    def get_selected_services(self, obj):
        """Коды выбранных доп. услуг (id для фронта)."""
        return list(obj.selected_services.values_list('code', flat=True))


class CruiseOrderSerializer(serializers.ModelSerializer):
    """Сериализация заявки на круиз для API: заказ + все нормализованные данные."""
    detail = serializers.SerializerMethodField()
    ship = serializers.SerializerMethodField()
    selected_cabin = serializers.SerializerMethodField()
    images = serializers.SerializerMethodField()
    timetable_stops = serializers.SerializerMethodField()
    travelers = serializers.SerializerMethodField()
    payer = serializers.SerializerMethodField()
    selected_services = serializers.SerializerMethodField()

    class Meta:
        model = CruiseOrder
        fields = (
            'id', 'cruise_id', 'currency', 'status', 'payment_type',
            'date_departure', 'date_return',
            'visited_countries',
            'created_at', 'updated_at',
            'detail', 'ship', 'selected_cabin', 'images', 'timetable_stops',
            'travelers', 'payer', 'selected_services',
        )
        read_only_fields = fields

    def get_detail(self, obj):
        try:
            return CruiseOrderDetailSerializer(obj.detail).data
        except CruiseOrderDetail.DoesNotExist:
            return None

    def get_ship(self, obj):
        try:
            return CruiseOrderShipSerializer(obj.ship).data
        except CruiseOrderShip.DoesNotExist:
            return None

    def get_selected_cabin(self, obj):
        try:
            return CruiseOrderSelectedCabinSerializer(obj.selected_cabin).data
        except CruiseOrderSelectedCabin.DoesNotExist:
            return None

    def get_images(self, obj):
        return list(obj.images.order_by('position', 'pk').values_list('url', flat=True))

    def get_timetable_stops(self, obj):
        qs = obj.timetable_stops.order_by('position', 'pk')
        return CruiseOrderTimetableStopSerializer(qs, many=True).data

    def get_travelers(self, obj):
        travelers = obj.travelers.order_by('position', 'pk')
        return [
            {
                'id': t.pk,
                'position': t.position,
                'traveler_type': t.traveler_type or 'adult',
                'gender': t.gender or 'male',
                'last_name': t.last_name,
                'first_name': t.first_name,
                'birth_date': t.birth_date,
                'citizenship': t.citizenship,
                'phone': t.phone,
                'email': t.email,
                'address': getattr(t, 'address', '') or '',
                'passport_series_number': t.passport_series_number,
                'passport_issue_date': t.passport_issue_date,
                'passport_valid_until': t.passport_valid_until,
                'passport_issued_by': t.passport_issued_by,
            }
            for t in travelers
        ]

    def get_payer(self, obj):
        if not hasattr(obj, 'payer') or obj.payer is None:
            return None
        p = obj.payer
        return {
            'last_name': p.last_name,
            'first_name': p.first_name,
            'birth_date': p.birth_date,
            'gender': p.gender,
            'citizenship': p.citizenship,
            'phone': p.phone,
            'email': p.email,
            'address': p.address,
            'passport_series_number': p.passport_series_number,
            'passport_issue_date': p.passport_issue_date,
            'passport_valid_until': p.passport_valid_until,
            'passport_issued_by': p.passport_issued_by,
        }

    def get_selected_services(self, obj):
        return list(obj.selected_services.values_list('code', flat=True))


class OrderPayerUpdateSerializer(serializers.Serializer):
    """Данные плательщика для PATCH заявки (все поля опциональны). Поля совпадают с OrderPayer."""
    last_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    first_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    birth_date = serializers.DateField(required=False, allow_null=True)
    gender = serializers.ChoiceField(
        choices=[('male', 'Мужчина'), ('female', 'Женщина')],
        required=False,
        allow_blank=True,
        default='male',
    )
    citizenship = serializers.CharField(max_length=10, required=False, allow_blank=True)
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True)
    email = serializers.EmailField(required=False, allow_blank=True)
    address = serializers.CharField(max_length=500, required=False, allow_blank=True)
    passport_series_number = serializers.CharField(max_length=20, required=False, allow_blank=True)
    passport_issue_date = serializers.DateField(required=False, allow_null=True)
    passport_valid_until = serializers.DateField(required=False, allow_null=True)
    passport_issued_by = serializers.CharField(max_length=500, required=False, allow_blank=True)

    def validate_phone(self, value):
        if not value or not str(value).strip():
            return ''
        normalized = normalize_phone(value)
        if len(normalized) < 10:
            raise serializers.ValidationError('Введите корректный номер телефона.')
        request = self.context.get('request')
        order = self.context.get('order')
        if request and getattr(request, 'user', None) and request.user.is_authenticated:
            acting_user = request.user
        elif order is not None:
            acting_user = order.user
        else:
            acting_user = None
        # Только для гостевой заявки: иначе пользователь уже в обычном аккаунте по SMS.
        if (
            acting_user
            and is_guest_account(acting_user)
            and is_phone_taken_by_other(normalized, acting_user)
        ):
            raise serializers.ValidationError(PHONE_TAKEN_MESSAGE)
        return normalized


class OrderTravelerUpdateSerializer(serializers.Serializer):
    """Данные участника для PATCH заявки (все поля опциональны). Поля совпадают с OrderTraveler."""
    position = serializers.IntegerField(required=False, default=0, min_value=0)
    traveler_type = serializers.ChoiceField(
        choices=[('adult', 'Взрослый'), ('child', 'Ребёнок')],
        required=False,
        allow_blank=True,
        default='adult',
    )
    gender = serializers.ChoiceField(
        choices=[('male', 'Мужчина'), ('female', 'Женщина')],
        required=False,
        allow_blank=True,
        default='male',
    )
    last_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    first_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    birth_date = serializers.DateField(required=False, allow_null=True)
    citizenship = serializers.CharField(max_length=10, required=False, allow_blank=True)
    phone = serializers.CharField(max_length=20, required=False, allow_blank=True)
    email = serializers.EmailField(required=False, allow_blank=True)
    address = serializers.CharField(max_length=500, required=False, allow_blank=True)
    passport_series_number = serializers.CharField(max_length=20, required=False, allow_blank=True)
    passport_issue_date = serializers.DateField(required=False, allow_null=True)
    passport_valid_until = serializers.DateField(required=False, allow_null=True)
    passport_issued_by = serializers.CharField(max_length=500, required=False, allow_blank=True)


class TourOrderPatchSerializer(serializers.Serializer):
    """Входные данные для PATCH заявки: payment_type, payer, travelers и/или выбранные услуги."""
    payment_type = serializers.ChoiceField(
        choices=[('', ''), ('online', 'Купить онлайн'), ('request', 'Оставить запрос')],
        required=False,
        allow_blank=True,
    )
    payer = OrderPayerUpdateSerializer(required=False)
    travelers = OrderTravelerUpdateSerializer(many=True, required=False)
    selected_services = serializers.ListField(
        child=serializers.CharField(max_length=50),
        required=False,
        allow_empty=True,
        help_text='Список кодов услуг (например: ["medical", "concierge"])',
    )


class CruiseOrderPatchSerializer(serializers.Serializer):
    """Входные данные для PATCH заявки на круиз: payment_type, payer, travelers и/или выбранные услуги."""
    payment_type = serializers.ChoiceField(
        choices=[('', ''), ('online', 'Купить онлайн'), ('request', 'Оставить запрос')],
        required=False,
        allow_blank=True,
    )
    payer = OrderPayerUpdateSerializer(required=False)
    travelers = OrderTravelerUpdateSerializer(many=True, required=False)
    selected_services = serializers.ListField(
        child=serializers.CharField(max_length=50),
        required=False,
        allow_empty=True,
        help_text='Список кодов услуг (например: ["medical", "concierge"])',
    )
