"""
Регистрация моделей order в админке.
"""
from django.contrib import admin
from django.contrib.contenttypes.admin import GenericStackedInline, GenericTabularInline

from .models import (
    TourOrder,
    OrderPayer,
    OrderTraveler,
    OrderHistory,
    TourOrderDetail,
    TourOrderFlight,
    TourOrderFlightSegment,
    CheckoutService,
    CruiseOrder,
    CruiseOrderDetail,
    UonLead,
)


class OrderPayerInline(admin.StackedInline):
    """Плательщик заказа — поля как у профиля пользователя (ФИО, паспорт, контакты)."""
    model = OrderPayer
    extra = 0
    max_num = 1
    min_num = 0
    fields = (
        ('last_name', 'first_name', 'birth_date', 'gender'),
        ('citizenship', 'phone', 'email'),
        'address',
        (
            'passport_series_number', 'passport_issue_date',
            'passport_valid_until', 'passport_issued_by',
        ),
    )
    verbose_name = 'Плательщик'
    verbose_name_plural = 'Плательщик'


class OrderTravelerInline(admin.TabularInline):
    model = OrderTraveler
    extra = 0
    fields = (
        'position', 'last_name', 'first_name', 'birth_date', 'traveler_type', 'gender','citizenship',
        'phone', 'email', 'passport_series_number', 'passport_issue_date',
        'passport_valid_until', 'passport_issued_by',
    )


class OrderHistoryInline(admin.TabularInline):
    """История заявки — только просмотр, редактирование и добавление запрещены."""
    model = OrderHistory
    extra = 0
    max_num = 20
    can_delete = False
    ordering = ['-at_time']
    readonly_fields = ('tour_order', 'user', 'action', 'order_traveler', 'at_time', 'changes')
    fields = readonly_fields

    def has_add_permission(self, request, obj=None):
        return False

    def has_change_permission(self, request, obj=None):
        return False


class TourOrderDetailInline(admin.StackedInline):
    """Данные тура (TourOutput) — только скалярные поля, без JSON."""
    model = TourOrderDetail
    extra = 0
    max_num = 1
    min_num = 0
    fields = (
        ('tour_identifier', 'name', 'currency', 'date', 'nights'),
        ('operator_name', 'hotel_name', 'hotel_region_name', 'hotel_sub_region_name', 'hotel_rating'),
        ('adults', 'childs', 'flight_nights', 'flight_place', 'hotel_place'),
        ('price', 'fuel_charge', 'placement', 'room_type'),
        ('is_charter', 'is_promo'),
        ('pictures', 'hotel_description'),
    )
    readonly_fields = ('created_at', 'updated_at')
    verbose_name = 'Данные тура'
    verbose_name_plural = 'Данные тура'


class TourOrderFlightInlineOnOrder(admin.StackedInline):
    """Один вариант перелёта на заявку (OneToOne). Сегменты — в отдельной модели «Варианты перелётов»."""
    model = TourOrderFlight
    fk_name = 'tour_order'
    extra = 0
    max_num = 1
    fields = (
        'position', 'date_forward', 'date_backward', 'is_default',
        ('price_value', 'price_currency'), ('fuel_charge_value', 'fuel_charge_currency'),
    )
    verbose_name = 'Вариант перелёта'
    verbose_name_plural = 'Варианты перелётов'


class TourOrderFlightSegmentInline(admin.TabularInline):
    """Сегменты перелёта — один сегмент = одна запись (дата/время, откуда/куда, рейс, оператор, багаж)."""
    model = TourOrderFlightSegment
    extra = 0
    fields = (
        'position',
        ('departure_date', 'departure_time'), ('arrival_date', 'arrival_time'),
        ('departure_place', 'arrival_place'),
        'flight_number', 'company_name', 'company_logo', 'baggage',
    )
    verbose_name = 'Сегмент перелёта'
    verbose_name_plural = 'Сегменты перелёта'


@admin.register(TourOrderFlight)
class TourOrderFlightAdmin(admin.ModelAdmin):
    """Редактирование варианта перелёта и его сегментов (обратный перелёт)."""
    list_display = ('id', 'tour_order', 'date_forward', 'date_backward', 'is_default')
    list_filter = ('tour_order',)
    raw_id_fields = ('tour_order',)
    inlines = [TourOrderFlightSegmentInline]
    fields = (
        'tour_order', 'position',
        'date_forward', 'date_backward', 'is_default',
        ('price_value', 'price_currency'), ('fuel_charge_value', 'fuel_charge_currency'),
    )


@admin.register(TourOrder)
class TourOrderAdmin(admin.ModelAdmin):
    list_display = (
        'id', 'tour_id', 'user', 'updated_by', 'status',
        'date_departure', 'date_return', 'created_at',
    )
    list_filter = ('status', 'created_at')
    search_fields = ('tour_id', 'user__username')
    readonly_fields = ('created_at', 'updated_at')
    raw_id_fields = ('user', 'updated_by')
    filter_horizontal = ('selected_services',)
    inlines = [
        OrderPayerInline,
        OrderTravelerInline,
        TourOrderDetailInline,
        TourOrderFlightInlineOnOrder,
        OrderHistoryInline,
    ]


class CruiseOrderPayerInline(GenericStackedInline):
    """Плательщик заявки на круиз (OrderPayer по GenericForeignKey)."""
    model = OrderPayer
    ct_field = 'content_type'
    ct_fk_field = 'object_id'
    extra = 0
    max_num = 1
    min_num = 0
    fields = (
        ('last_name', 'first_name', 'birth_date', 'gender'),
        ('citizenship', 'phone', 'email'),
        'address',
        (
            'passport_series_number', 'passport_issue_date',
            'passport_valid_until', 'passport_issued_by',
        ),
    )
    verbose_name = 'Плательщик'
    verbose_name_plural = 'Плательщик'


class CruiseOrderTravelerInline(GenericTabularInline):
    """Участники заявки на круиз (OrderTraveler по GenericForeignKey)."""
    model = OrderTraveler
    ct_field = 'content_type'
    ct_fk_field = 'object_id'
    extra = 0
    fields = (
        'position', 'last_name', 'first_name', 'birth_date', 'traveler_type', 'gender', 'citizenship',
        'phone', 'email', 'passport_series_number', 'passport_issue_date',
        'passport_valid_until', 'passport_issued_by',
    )


class CruiseOrderDetailInline(admin.StackedInline):
    model = CruiseOrderDetail
    extra = 0
    max_num = 1
    min_num = 0
    fields = (
        ('cruise_identifier', 'name', 'beautiful_name'),
        ('route_short', 'ship_name', 'start_city_name'),
        ('date_start', 'date_end', 'days', 'nights'),
        ('currency', 'price'),
        ('include', 'additional', 'important'),
    )
    readonly_fields = ('created_at', 'updated_at')
    verbose_name = 'Данные круиза'
    verbose_name_plural = 'Данные круиза'


@admin.register(CruiseOrder)
class CruiseOrderAdmin(admin.ModelAdmin):
    list_display = (
        'id', 'cruise_id', 'user', 'updated_by', 'status',
        'date_departure', 'date_return', 'created_at',
    )
    list_filter = ('status', 'created_at')
    search_fields = ('cruise_id', 'user__username')
    readonly_fields = ('created_at', 'updated_at')
    raw_id_fields = ('user', 'updated_by')
    filter_horizontal = ('selected_services',)
    inlines = [
        CruiseOrderPayerInline,
        CruiseOrderTravelerInline,
        CruiseOrderDetailInline,
    ]


# @admin.register(OrderTraveler)
# class OrderTravelerAdmin(admin.ModelAdmin):
#     list_display = ('id', 'tour_order', 'position', 'last_name', 'first_name', 'phone')
#     list_filter = ('tour_order',)
#     search_fields = ('last_name', 'first_name', 'phone', 'email')
#     raw_id_fields = ('tour_order',)


# @admin.register(OrderHistory)
# class OrderHistoryAdmin(admin.ModelAdmin):
#     list_display = ('id', 'tour_order', 'user', 'action', 'order_traveler', 'at_time')
#     list_filter = ('action', 'at_time')
#     readonly_fields = ('tour_order', 'user', 'action', 'order_traveler', 'at_time', 'changes')
#     raw_id_fields = ('tour_order', 'user', 'order_traveler')


# @admin.register(TourOrderDetail)
# class TourOrderDetailAdmin(admin.ModelAdmin):
#     list_display = ('id', 'tour_order', 'name', 'tour_identifier', 'price', 'date', 'nights')
#     list_filter = ('currency',)
#     search_fields = ('name', 'tour_identifier')
#     raw_id_fields = ('tour_order',)
#     readonly_fields = ('created_at', 'updated_at')


# class TourOrderFlightInlineOnFlights(admin.TabularInline):
#     """Варианты перелётов на странице «Перелёты по заявке»."""
#     model = TourOrderFlight
#     fk_name = 'tour_order_flights'
#     extra = 0
#     fields = ('position', 'date_forward', 'date_backward', 'is_default', 'price', 'fuel_charge', 'forward', 'backward')


# @admin.register(TourOrderFlights)
# class TourOrderFlightsAdmin(admin.ModelAdmin):
#     list_display = ('id', 'tour_order', 'created_at')
#     raw_id_fields = ('tour_order',)
#     readonly_fields = ('created_at', 'updated_at')
#     inlines = [TourOrderFlightInlineOnFlights]


# @admin.register(TourOrderFlight)
# class TourOrderFlightAdmin(admin.ModelAdmin):
#     list_display = ('id', 'tour_order_flights', 'position', 'date_forward', 'date_backward', 'is_default')
#     list_filter = ('tour_order_flights',)
#     raw_id_fields = ('tour_order_flights',)


@admin.register(CheckoutService)
class CheckoutServiceAdmin(admin.ModelAdmin):
    list_display = ('code', 'title', 'price_display', 'price_number', 'position', 'is_active')
    list_editable = ('position', 'is_active')
    list_filter = ('is_active',)
    search_fields = ('code', 'title')
    ordering = ('position', 'pk')
    fields = (
        'code', 'title', 'subtitle', 'list_items', 'desc',
        'price_display', 'price_number', 'img', 'position', 'is_active',
    )


@admin.register(UonLead)
class UonLeadAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'status',
        'user',
        'u_phone',
        'u_name',
        'source',
        'order_content_type',
        'order_object_id',
        'created_at',
        'updated_at',
    )
    list_filter = ('status', 'order_content_type', 'created_at')
    search_fields = (
        'u_phone',
        'u_name',
        'source',
        'user__username',
        'user__email',
    )
    raw_id_fields = ('user',)
    readonly_fields = ('request_json', 'response_json', 'files_json', 'created_at', 'updated_at')
    ordering = ('-created_at',)
