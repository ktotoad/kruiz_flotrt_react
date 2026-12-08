"""
Модели приложения order — заявки/заказы (туры, авиабилеты, круизы).

- BaseOrder: общие поля заказа, история (кто создал/изменил).
- TourOrder: заявка на тур (Tourvisor).
- CruiseOrder: заявка на круиз (Infoflot).
- OrderPayer: плательщик заказа (GenericForeignKey на любой заказ), поля как у UserProfile.
- OrderTraveler: участники поездки (GenericForeignKey на любой заказ).
- OrderHistory: история изменений заявки и данных участников.
- TourOrderDetail / CruiseOrderDetail: снимки данных тура/круиза.
- TourOrderFlight / TourOrderFlightSegment: варианты перелётов и сегменты.
"""
from django.conf import settings
from django.contrib.contenttypes.fields import GenericForeignKey, GenericRelation
from django.contrib.contenttypes.models import ContentType
from django.db import models
from django.db.models import Sum


class BaseOrder(models.Model):
    """
    Абстрактный базовый класс заказа.

    Общие поля: кто создал/обновил, даты туда/обратно, статус.
    Используется для туров, авиабилетов, круизов и т.д.
    """
    class Status(models.TextChoices):
        DRAFT = 'draft', 'Черновик'
        REQUEST = 'request', 'Заявка'
        UNPAYED = 'unpayed', 'Не оплачен'
        ACTIVE = 'active', 'Активный'
        CONFIRMED = 'confirmed', 'Подтверждён'
        CANCELLED = 'cancelled', 'Отменён'
        FINISHED = 'finished', 'Завершен'

    class PaymentType(models.TextChoices):
        """Способ оформления: оплата онлайн или оставить заявку (без оплаты)."""
        ONLINE = 'online', 'Купить онлайн'
        REQUEST = 'request', 'Оставить запрос'

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='%(class)s_orders',
        verbose_name='Пользователь (создатель заявки)',
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='%(class)s_orders_updated',
        verbose_name='Кто последний раз изменил',
    )
    date_departure = models.DateField(
        null=True,
        blank=True,
        verbose_name='Дата туда (вылет/отправление)',
    )
    date_return = models.DateField(
        null=True,
        blank=True,
        verbose_name='Дата обратно (возвращение)',
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.REQUEST,
        verbose_name='Статус заказа',
    )
    payment_type = models.CharField(
        max_length=20,
        choices=PaymentType.choices,
        blank=True,
        default='',
        verbose_name='Способ оформления (онлайн / заявка)',
    )
    visited_countries = models.JSONField(
        default=list,
        blank=True,
        verbose_name='Посещаемые страны',
        help_text='Список названий стран (JSON-массив строк), заполняется при создании заявки',
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Создан')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Обновлён')

    class Meta:
        abstract = True
        ordering = ['-created_at']

    def __str__(self):
        return f'Заказ #{self.pk} ({self.get_status_display()})'

    def calculate_payment(self):
        """
        Сумма к оплате в рублях. Должна быть переопределена в наследнике.
        Разная логика для туров, авиа, круизов и т.д.
        """
        raise NotImplementedError('Подкласс должен реализовать calculate_payment()')

    def get_payment_success_link(self):
        """
        Относительный путь для возврата после успешной оплаты.
        Должен быть переопределён в наследнике (например /tour/payment_success/<id>/).
        """
        raise NotImplementedError('Подкласс должен реализовать get_payment_success_link()')


class TourOrder(BaseOrder):
    """
    Заявка на тур (Tourvisor).

    Идентификатор тура и валюта. Данные тура и перелётов — в TourOrderDetail
    и TourOrderFlight / TourOrderFlightSegment (для удобного редактирования в админке).
    Выбранные доп. услуги (медстраховка, консьерж и т.д.) — через selected_services (M2M).
    """
    tour_id = models.BigIntegerField(
        verbose_name='Идентификатор тура (Tourvisor)',
        db_index=True,
    )
    currency = models.CharField(
        max_length=10,
        blank=True,
        default='RUB',
        verbose_name='Валюта на момент заявки',
    )
    selected_services = models.ManyToManyField(
        'order.CheckoutService',
        blank=True,
        related_name='tour_orders',
        verbose_name='Выбранные доп. услуги',
    )

    class Meta(BaseOrder.Meta):
        verbose_name = 'Заявка на тур'
        verbose_name_plural = 'Заявки на туры'

    def __str__(self):
        return f'Тур #{self.tour_id} — {self.get_status_display()}'

    def calculate_payment(self):
        """
        Сумма к оплате в рублях: цена тура + топливный сбор из detail
        плюс сумма цен выбранных доп. услуг (selected_services).
        """
        total = 0
        if hasattr(self, 'detail') and self.detail:
            total += self.detail.price or 0
            total += self.detail.fuel_charge or 0
        total += self.selected_services.aggregate(
            s=Sum('price_number')
        )['s'] or 0
        return total

    def get_payment_success_link(self):
        """Абсолютная ссылка на страницу успешной оплаты для тура."""
        base = getattr(settings, 'SITE_URL', '').rstrip('/')
        path = f'/profile/checkout/{self.pk}/final'
        return f'{base}{path}' if base else path


class CruiseOrder(BaseOrder):
    """
    Заявка на круиз (Infoflot).

    Хранит идентификатор круиза и валюту на момент оформления. Снимок данных круиза
    (название/маршрут/даты/цена и т.д.) — в CruiseOrderDetail.
    Выбранные доп. услуги — через selected_services (M2M) аналогично TourOrder.
    """
    cruise_id = models.BigIntegerField(
        verbose_name='Идентификатор круиза (Infoflot)',
        db_index=True,
    )
    currency = models.CharField(
        max_length=10,
        blank=True,
        default='RUB',
        verbose_name='Валюта на момент заявки',
    )
    selected_services = models.ManyToManyField(
        'order.CheckoutService',
        blank=True,
        related_name='cruise_orders',
        verbose_name='Выбранные доп. услуги',
    )

    class Meta(BaseOrder.Meta):
        verbose_name = 'Заявка на круиз'
        verbose_name_plural = 'Заявки на круизы'

    def __str__(self):
        return f'Круиз #{self.cruise_id} — {self.get_status_display()}'

    def calculate_payment(self):
        """
        Сумма к оплате в рублях: цена круиза из detail
        плюс сумма цен выбранных доп. услуг (selected_services).
        """
        total = 0
        if hasattr(self, 'detail') and self.detail:
            total += self.detail.price or 0
        total += self.selected_services.aggregate(
            s=Sum('price_number')
        )['s'] or 0
        return total

    def get_payment_success_link(self):
        """Абсолютная ссылка на страницу успешной оплаты для круиза."""
        base = getattr(settings, 'SITE_URL', '').rstrip('/')
        path = f'/profile/cruise-checkout/{self.pk}/final'
        return f'{base}{path}' if base else path

    # Общие модели плательщика и участников (OrderPayer, OrderTraveler) по GenericForeignKey
    payer_relation = GenericRelation(
        'order.OrderPayer',
        content_type_field='content_type',
        object_id_field='object_id',
    )
    travelers = GenericRelation(
        'order.OrderTraveler',
        content_type_field='content_type',
        object_id_field='object_id',
    )

    @property
    def payer(self):
        """Плательщик заявки (один на заказ)."""
        return self.payer_relation.first()


class UonLead(models.Model):
    """
    Лог создания лида в U-ON для заявки.

    Нужен для идемпотентности: на один заказ внешний запрос создаётся только один раз.
    """

    class Status(models.TextChoices):
        PENDING = 'pending', 'Ожидает'
        SUCCESS = 'success', 'Успешно'
        FAILED = 'failed', 'Ошибка'

    order_content_type = models.ForeignKey(
        ContentType,
        on_delete=models.PROTECT,
        related_name='uon_leads',
        verbose_name='Тип заказа',
    )
    order_object_id = models.PositiveBigIntegerField(
        db_index=True,
        verbose_name='ID заказа',
    )
    order = GenericForeignKey('order_content_type', 'order_object_id')

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='uon_leads',
        verbose_name='Пользователь',
    )

    source = models.CharField(
        max_length=200,
        default='Заявка с сайта Куда.РУ',
        verbose_name='Источник (source)',
    )
    u_name = models.CharField(
        max_length=300,
        blank=True,
        default='',
        verbose_name='Имя (u_name)',
    )
    u_phone = models.CharField(
        max_length=50,
        blank=True,
        default='',
        verbose_name='Телефон (u_phone)',
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        verbose_name='Статус',
    )
    request_json = models.JSONField(
        null=True,
        blank=True,
        verbose_name='Тело заявки (JSON)',
    )
    response_json = models.JSONField(
        null=True,
        blank=True,
        verbose_name='Ответ U-ON (JSON)',
    )
    files_json = models.JSONField(
        null=True,
        blank=True,
        verbose_name='Файлы U-ON (JSON)',
    )
    error_text = models.TextField(
        blank=True,
        default='',
        verbose_name='Текст ошибки',
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Создано')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Обновлено')

    class Meta:
        verbose_name = 'U-ON лид'
        verbose_name_plural = 'U-ON лиды'
        constraints = [
            models.UniqueConstraint(
                fields=['order_content_type', 'order_object_id'],
                name='unique_uon_lead_per_order',
            )
        ]
        ordering = ['-created_at']

    def __str__(self):
        return f'U-ON лид ({self.status}) для заказа {self.order_content_type_id}:{self.order_object_id}'


class AbstractOrderPayer(models.Model):
    """
    Абстрактная модель плательщика заказа.
    Общие поля: ФИО, паспорт, контакты (как UserProfile).
    """
    last_name = models.CharField(max_length=150, blank=True, verbose_name='Фамилия')
    first_name = models.CharField(max_length=150, blank=True, verbose_name='Имя')
    birth_date = models.DateField(null=True, blank=True, verbose_name='Дата рождения')
    GENDER_MALE = 'male'
    GENDER_FEMALE = 'female'
    GENDER_CHOICES = [
        (GENDER_MALE, 'Мужчина'),
        (GENDER_FEMALE, 'Женщина'),
    ]
    gender = models.CharField(
        max_length=10,
        choices=GENDER_CHOICES,
        blank=True,
        default=GENDER_MALE,
        verbose_name='Пол',
    )
    citizenship = models.CharField(
        max_length=10,
        blank=True,
        default='RU',
        verbose_name='Гражданство (код страны)',
    )
    phone = models.CharField(max_length=20, blank=True, verbose_name='Номер телефона')
    email = models.EmailField(blank=True, verbose_name='Электронная почта')
    address = models.CharField(max_length=500, blank=True, verbose_name='Адрес проживания')
    passport_series_number = models.CharField(
        max_length=20,
        blank=True,
        verbose_name='Серия и номер паспорта',
    )
    passport_issue_date = models.DateField(
        null=True,
        blank=True,
        verbose_name='Дата выдачи паспорта',
    )
    passport_valid_until = models.DateField(
        null=True,
        blank=True,
        verbose_name='Паспорт действует до',
    )
    passport_issued_by = models.CharField(
        max_length=500,
        blank=True,
        verbose_name='Кем выдан паспорт',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class OrderPayer(AbstractOrderPayer):
    """
    Плательщик заказа (данные для договора, платёжных документов).

    Связь с заказом: GenericForeignKey (подходит для TourOrder и CruiseOrder).
    tour_order оставлен для обратной совместимости (миграция заполнит content_type/object_id).
    """
    content_type = models.ForeignKey(
        ContentType,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        verbose_name='Тип заказа',
    )
    object_id = models.PositiveBigIntegerField(null=True, blank=True, verbose_name='ID заказа')
    order = GenericForeignKey('content_type', 'object_id')

    tour_order = models.OneToOneField(
        TourOrder,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='payer',
        verbose_name='Заявка на тур (legacy)',
    )

    class Meta:
        verbose_name = 'Плательщик заказа'
        verbose_name_plural = 'Плательщики заказов'

    def __str__(self):
        order_id = self.object_id or getattr(self.tour_order_id, '', '')
        return f'{self.last_name} {self.first_name}'.strip() or f'Плательщик (заявка #{order_id})'


class AbstractOrderTraveler(models.Model):
    """
    Абстрактная модель участника поездки.
    Общие поля: тип (взрослый/ребёнок), пол, ФИО, паспорт, контакты.
    """
    position = models.PositiveSmallIntegerField(
        default=0,
        verbose_name='Порядок (для отображения)',
    )
    class TravelerType(models.TextChoices):
        ADULT = 'adult', 'Взрослый'
        CHILD = 'child', 'Ребёнок'
    traveler_type = models.CharField(
        max_length=10,
        choices=TravelerType.choices,
        blank=True,
        default=TravelerType.ADULT,
        verbose_name='Взрослый / ребёнок',
    )
    GENDER_MALE = 'male'
    GENDER_FEMALE = 'female'
    GENDER_CHOICES = [
        (GENDER_MALE, 'Мужчина'),
        (GENDER_FEMALE, 'Женщина'),
    ]
    gender = models.CharField(
        max_length=10,
        choices=GENDER_CHOICES,
        blank=True,
        default=GENDER_MALE,
        verbose_name='Пол',
    )
    last_name = models.CharField(max_length=150, blank=True, verbose_name='Фамилия')
    first_name = models.CharField(max_length=150, blank=True, verbose_name='Имя')
    birth_date = models.DateField(null=True, blank=True, verbose_name='Дата рождения')
    citizenship = models.CharField(
        max_length=10,
        blank=True,
        default='RU',
        verbose_name='Гражданство (код страны)',
    )
    phone = models.CharField(max_length=20, blank=True, verbose_name='Номер телефона')
    email = models.EmailField(blank=True, verbose_name='Электронная почта')
    address = models.CharField(max_length=500, blank=True, verbose_name='Адрес проживания')
    passport_series_number = models.CharField(
        max_length=20,
        blank=True,
        verbose_name='Серия и номер паспорта',
    )
    passport_issue_date = models.DateField(
        null=True,
        blank=True,
        verbose_name='Дата выдачи паспорта',
    )
    passport_valid_until = models.DateField(
        null=True,
        blank=True,
        verbose_name='Паспорт действует до',
    )
    passport_issued_by = models.CharField(
        max_length=500,
        blank=True,
        verbose_name='Кем выдан паспорт',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class OrderTraveler(AbstractOrderTraveler):
    """
    Участник поездки по заявке.

    Связь с заказом: GenericForeignKey (подходит для TourOrder и CruiseOrder).
    tour_order оставлен для обратной совместимости.
    """
    content_type = models.ForeignKey(
        ContentType,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        verbose_name='Тип заказа',
    )
    object_id = models.PositiveBigIntegerField(null=True, blank=True, verbose_name='ID заказа')
    order = GenericForeignKey('content_type', 'object_id')

    tour_order = models.ForeignKey(
        TourOrder,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='travelers',
        verbose_name='Заявка на тур (legacy)',
    )

    class Meta:
        verbose_name = 'Участник заявки'
        verbose_name_plural = 'Участники заявки'
        ordering = ['position', 'pk']

    def __str__(self):
        return f'{self.last_name} {self.first_name}'.strip() or f'Участник #{self.position}'


class OrderHistory(models.Model):
    """
    История изменений заявки и данных участников.

    Кто создал заявку, кто и когда изменил заявку или данные участника.
    """
    class Action(models.TextChoices):
        CREATED = 'created', 'Создана заявка'
        UPDATED = 'updated', 'Изменена заявка'
        TRAVELER_ADDED = 'traveler_added', 'Добавлен участник'
        TRAVELER_UPDATED = 'traveler_updated', 'Изменён участник'
        STATUS_CHANGED = 'status_changed', 'Изменён статус'

    tour_order = models.ForeignKey(
        TourOrder,
        on_delete=models.CASCADE,
        related_name='history',
        verbose_name='Заявка на тур',
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='order_history_entries',
        verbose_name='Кто выполнил действие',
    )
    action = models.CharField(
        max_length=20,
        choices=Action.choices,
        verbose_name='Действие',
    )
    order_traveler = models.ForeignKey(
        OrderTraveler,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='history',
        verbose_name='Участник (если действие касалось участника)',
    )
    at_time = models.DateTimeField(auto_now_add=True, verbose_name='Время')
    changes = models.JSONField(
        null=True,
        blank=True,
        verbose_name='Изменения (например: {"field": "status", "old": "request", "new": "confirmed"})',
    )

    class Meta:
        verbose_name = 'Запись истории заявки'
        verbose_name_plural = 'История заявок'
        ordering = ['-at_time']

    def __str__(self):
        return f'{self.get_action_display()} — {self.at_time}'


# --- Доп. услуги на шаге оформления (checkout Services) ---


class CheckoutService(models.Model):
    """
    Дополнительная услуга на шаге оформления заявки (медстраховка, консьерж и т.д.).

    Структура для отображения на фронте: заголовок, подзаголовок, список пунктов,
    описание, цена (строка и число для расчётов), картинка.
    """
    code = models.CharField(
        max_length=50,
        unique=True,
        db_index=True,
        verbose_name='Код (id для фронта, например: medical, concierge)',
    )
    title = models.CharField(max_length=255, verbose_name='Название')
    subtitle = models.CharField(
        max_length=500,
        blank=True,
        verbose_name='Подзаголовок',
    )
    list_items = models.JSONField(
        default=list,
        blank=True,
        verbose_name='Список пунктов (массив строк)',
        help_text='Например: ["Пункт 1", "Пункт 2"]',
    )
    desc = models.TextField(blank=True, verbose_name='Описание')
    price_display = models.CharField(
        max_length=50,
        blank=True,
        verbose_name='Цена для отображения (например: 3 990 ₽)',
    )
    price_number = models.PositiveIntegerField(
        default=0,
        verbose_name='Цена числом (для расчёта суммы)',
    )
    img = models.CharField(
        max_length=500,
        blank=True,
        verbose_name='Путь к изображению (URL или /assets/...)',
    )
    position = models.PositiveSmallIntegerField(
        default=0,
        verbose_name='Порядок отображения',
    )
    is_active = models.BooleanField(default=True, verbose_name='Активна')

    class Meta:
        verbose_name = 'Услуга оформления'
        verbose_name_plural = 'Услуги оформления'
        ordering = ['position', 'pk']

    def __str__(self):
        return self.title or self.code


# --- Данные тура (TourOutput): отдельная модель для редактирования в админке ---


class TourOrderDetail(models.Model):
    """
    Данные тура по заявке (соответствует TourOutput API).

    Один к одному с TourOrder. Поля можно редактировать в админке.
    Вложенные структуры (departure, hotel, meal, operator) — JSON для гибкости.
    """
    tour_order = models.OneToOneField(
        TourOrder,
        on_delete=models.CASCADE,
        related_name='detail',
        verbose_name='Заявка на тур',
    )
    # Скаляры TourOutput
    tour_identifier = models.CharField(
        max_length=50,
        blank=True,
        db_index=True,
        verbose_name='Идентификатор тура (API id)',
    )
    adults = models.PositiveSmallIntegerField(null=True, blank=True, verbose_name='Количество взрослых')
    childs = models.PositiveSmallIntegerField(null=True, blank=True, verbose_name='Количество детей')
    currency = models.CharField(max_length=10, blank=True, verbose_name='Валюта')
    date = models.DateField(null=True, blank=True, verbose_name='Дата вылета')
    flight_nights = models.PositiveSmallIntegerField(
        null=True,
        blank=True,
        verbose_name='Количество ночей в дороге',
    )
    flight_place = models.PositiveSmallIntegerField(
        null=True,
        blank=True,
        verbose_name='Места на рейсах (1 — под запрос, 2 — мало)',
    )
    fuel_charge = models.IntegerField(null=True, blank=True, verbose_name='Топливный сбор')
    hotel_description = models.TextField(blank=True, verbose_name='Краткое описание отеля')
    hotel_place = models.PositiveSmallIntegerField(
        null=True,
        blank=True,
        verbose_name='Места в отеле (1 — под запрос, 2 — мгновенное подтверждение)',
    )
    is_charter = models.BooleanField(default=False, verbose_name='Чартерный перелёт')
    is_promo = models.BooleanField(default=False, verbose_name='Промо (сниженная комиссия)')
    name = models.CharField(max_length=500, blank=True, verbose_name='Название')
    nights = models.PositiveSmallIntegerField(null=True, blank=True, verbose_name='Количество ночей')
    pictures = models.JSONField(
        default=list,
        blank=True,
        verbose_name='Фото отеля (список URL)',
        help_text='Ссылки на фотографии отеля из запроса детального по отелю (Hotel.images).',
    )
    placement = models.CharField(max_length=200, blank=True, verbose_name='Тип размещения')
    price = models.IntegerField(null=True, blank=True, verbose_name='Итоговая цена')
    room_type = models.CharField(max_length=200, blank=True, verbose_name='Тип комнаты')
    # Скаляры из вложенных объектов (для выборки/отображения без разбора JSON)
    operator_name = models.CharField(max_length=500, blank=True, verbose_name='Название туроператора')
    hotel_name = models.CharField(max_length=500, blank=True, verbose_name='Название отеля')
    hotel_region_name = models.CharField(max_length=200, blank=True, verbose_name='Регион отеля (курорт)')
    hotel_sub_region_name = models.CharField(max_length=200, blank=True, verbose_name='Субрегион отеля')
    hotel_rating = models.FloatField(null=True, blank=True, verbose_name='Рейтинг отеля')
    # Вложенные объекты API (Departure, HotelCompact, Meal, Operator)
    departure = models.JSONField(null=True, blank=True, verbose_name='Город вылета (Departure)')
    hotel = models.JSONField(null=True, blank=True, verbose_name='Отель (HotelCompact)')
    meal = models.JSONField(null=True, blank=True, verbose_name='Питание (Meal)')
    operator = models.JSONField(null=True, blank=True, verbose_name='Туроператор (Operator)')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Данные тура по заявке'
        verbose_name_plural = 'Данные тура по заявкам'

    def __str__(self):
        return f'Тур: {self.name or self.tour_identifier}'


# =====================================================================
#  Часть 1 — Общая информация о круизе (снимок на момент бронирования)
# =====================================================================


class CruiseOrderDetail(models.Model):
    """
    Данные круиза по заявке (payload.cruise).

    Один к одному с CruiseOrder. Скалярные поля круиза из Infoflot API —
    без JSON, чтобы менеджер мог редактировать каждое поле в админке.
    Поле ``price`` используется в calculate_payment().
    """
    cruise_order = models.OneToOneField(
        CruiseOrder,
        on_delete=models.CASCADE,
        related_name='detail',
        verbose_name='Заявка на круиз',
    )
    cruise_identifier = models.CharField(
        max_length=50, blank=True, db_index=True,
        verbose_name='ID круиза (Infoflot)',
    )
    name = models.CharField(max_length=500, blank=True, verbose_name='Название (код рейса)')
    beautiful_name = models.CharField(max_length=500, blank=True, verbose_name='Красивое название')
    route = models.TextField(blank=True, verbose_name='Полный маршрут')
    route_short = models.CharField(max_length=500, blank=True, verbose_name='Маршрут (кратко)')
    date_start = models.DateTimeField(null=True, blank=True, verbose_name='Дата начала круиза')
    date_end = models.DateTimeField(null=True, blank=True, verbose_name='Дата окончания круиза')
    days = models.PositiveSmallIntegerField(null=True, blank=True, verbose_name='Дней')
    nights = models.PositiveSmallIntegerField(null=True, blank=True, verbose_name='Ночей')
    currency = models.CharField(max_length=10, blank=True, default='RUB', verbose_name='Валюта')
    min_price = models.IntegerField(null=True, blank=True, verbose_name='Минимальная цена круиза')
    min_price_absolute = models.IntegerField(null=True, blank=True, verbose_name='Абсолютный минимум цены')
    start_city_id = models.IntegerField(null=True, blank=True, verbose_name='ID города отправления')
    start_city_name = models.CharField(max_length=200, blank=True, verbose_name='Город отправления')
    ship_type = models.PositiveSmallIntegerField(null=True, blank=True, verbose_name='Тип судна (код)')
    include = models.TextField(blank=True, verbose_name='Включено в стоимость (HTML)')
    additional = models.TextField(blank=True, verbose_name='Оплачивается отдельно (HTML)')
    important = models.TextField(blank=True, verbose_name='Важная информация (HTML)')
    discounts_text = models.TextField(blank=True, verbose_name='Текст о скидках (HTML)')
    one_way = models.BooleanField(default=False, verbose_name='В одну сторону')
    free_cabins = models.PositiveSmallIntegerField(null=True, blank=True, verbose_name='Свободных кают')
    ship_name = models.CharField(max_length=500, blank=True, verbose_name='Название теплохода')
    price = models.IntegerField(
        null=True, blank=True,
        verbose_name='Итоговая цена заявки (для расчёта оплаты)',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Данные круиза по заявке'
        verbose_name_plural = 'Данные круизов по заявкам'

    def __str__(self):
        return f'Круиз: {self.beautiful_name or self.name or self.cruise_identifier}'


class CruiseOrderShip(models.Model):
    """
    Данные теплохода по заявке (payload.ship / shipDescription).

    Один к одному с CruiseOrder. Хранит основные характеристики судна
    на момент бронирования.
    """
    cruise_order = models.OneToOneField(
        CruiseOrder,
        on_delete=models.CASCADE,
        related_name='ship',
        verbose_name='Заявка на круиз',
    )
    ship_id = models.IntegerField(null=True, blank=True, db_index=True, verbose_name='ID теплохода (Infoflot)')
    name = models.CharField(max_length=500, blank=True, verbose_name='Название теплохода')
    url_slug = models.CharField(max_length=200, blank=True, verbose_name='URL-slug теплохода')
    stars = models.PositiveSmallIntegerField(null=True, blank=True, verbose_name='Звёздность')
    ship_type = models.PositiveSmallIntegerField(null=True, blank=True, verbose_name='Тип судна (код)')
    type_name = models.CharField(max_length=200, blank=True, verbose_name='Тип судна (название)')
    operator_id = models.CharField(max_length=50, blank=True, verbose_name='ID оператора')
    operator_name = models.CharField(max_length=500, blank=True, verbose_name='Оператор (компания)')
    captain = models.CharField(max_length=300, blank=True, verbose_name='Капитан')
    cruise_director = models.CharField(max_length=300, blank=True, verbose_name='Директор круиза')
    description = models.TextField(blank=True, verbose_name='Описание теплохода (HTML)')
    services_html = models.TextField(blank=True, verbose_name='Услуги на борту (HTML)')
    scheme_url = models.URLField(max_length=1000, blank=True, verbose_name='Схема теплохода (SVG URL)')
    photo_url = models.URLField(max_length=1000, blank=True, verbose_name='Главное фото теплохода')
    passengers = models.PositiveSmallIntegerField(null=True, blank=True, verbose_name='Вместимость (пассажиры)')
    length_m = models.DecimalField(
        max_digits=6, decimal_places=1, null=True, blank=True,
        verbose_name='Длина (м)',
    )
    width_m = models.DecimalField(
        max_digits=6, decimal_places=1, null=True, blank=True,
        verbose_name='Ширина (м)',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Теплоход по заявке'
        verbose_name_plural = 'Теплоходы по заявкам'

    def __str__(self):
        return self.name or f'Теплоход (заявка #{self.cruise_order_id})'


class CruiseOrderTimetableStop(models.Model):
    """
    Пункт расписания круиза (элемент массива payload.timetable).

    FK → CruiseOrder. Каждая остановка маршрута — отдельная запись.
    """
    cruise_order = models.ForeignKey(
        CruiseOrder,
        on_delete=models.CASCADE,
        related_name='timetable_stops',
        verbose_name='Заявка на круиз',
    )
    position = models.PositiveSmallIntegerField(default=0, verbose_name='Порядок')
    date_arrival = models.DateTimeField(null=True, blank=True, verbose_name='Дата/время прибытия')
    date_departure = models.DateTimeField(null=True, blank=True, verbose_name='Дата/время отправления')
    place = models.CharField(max_length=300, blank=True, verbose_name='Место (город)')
    city_id = models.IntegerField(null=True, blank=True, verbose_name='ID города (Infoflot)')
    city_name = models.CharField(max_length=300, blank=True, verbose_name='Название города')
    city_name_en = models.CharField(max_length=300, blank=True, verbose_name='Город (англ.)')
    port = models.IntegerField(null=True, blank=True, verbose_name='ID порта')
    description = models.TextField(blank=True, verbose_name='Описание / экскурсии (HTML)')

    class Meta:
        verbose_name = 'Пункт расписания круиза'
        verbose_name_plural = 'Расписание круиза'
        ordering = ['cruise_order', 'position', 'pk']

    def __str__(self):
        arrival = self.date_arrival.strftime('%d.%m') if self.date_arrival else '—'
        return f'{arrival} {self.place}'


class CruiseOrderImage(models.Model):
    """
    Фото круиза (элемент массива payload.images).

    FK → CruiseOrder. Объединённые фотографии круиза и теплохода.
    """
    cruise_order = models.ForeignKey(
        CruiseOrder,
        on_delete=models.CASCADE,
        related_name='images',
        verbose_name='Заявка на круиз',
    )
    position = models.PositiveSmallIntegerField(default=0, verbose_name='Порядок')
    url = models.URLField(max_length=1000, verbose_name='URL фотографии')

    class Meta:
        verbose_name = 'Фото круиза'
        verbose_name_plural = 'Фото круиза'
        ordering = ['cruise_order', 'position', 'pk']

    def __str__(self):
        return f'Фото #{self.position} (заявка #{self.cruise_order_id})'


class CruiseOrderShipCabinType(models.Model):
    """
    Тип каюты теплохода (элемент массива payload.shipCabinTypes).

    FK → CruiseOrder. Все категории кают, доступные на теплоходе,
    с ценами из cabinsData.prices на момент бронирования.
    """
    cruise_order = models.ForeignKey(
        CruiseOrder,
        on_delete=models.CASCADE,
        related_name='ship_cabin_types',
        verbose_name='Заявка на круиз',
    )
    type_id = models.IntegerField(db_index=True, verbose_name='ID типа каюты (Infoflot)')
    name = models.CharField(max_length=300, verbose_name='Название категории')
    description = models.TextField(blank=True, verbose_name='Описание категории (HTML)')
    position = models.PositiveSmallIntegerField(default=0, verbose_name='Порядок')
    is_eco = models.BooleanField(default=False, verbose_name='Эконом')
    price_default = models.IntegerField(null=True, blank=True, verbose_name='Цена базовая')
    price_adult = models.IntegerField(null=True, blank=True, verbose_name='Цена на взрослого')
    infoflot_bonus = models.IntegerField(null=True, blank=True, verbose_name='Бонус Инфофлот')

    class Meta:
        verbose_name = 'Тип каюты теплохода'
        verbose_name_plural = 'Типы кают теплохода'
        ordering = ['cruise_order', 'position', 'pk']

    def __str__(self):
        return self.name


class CruiseOrderShipCabinTypePhoto(models.Model):
    """
    Фото типа каюты (вложенный массив photos внутри shipCabinTypes).
    """
    cabin_type = models.ForeignKey(
        CruiseOrderShipCabinType,
        on_delete=models.CASCADE,
        related_name='photos',
        verbose_name='Тип каюты',
    )
    position = models.PositiveSmallIntegerField(default=0, verbose_name='Порядок')
    url = models.URLField(max_length=1000, verbose_name='URL фотографии')

    class Meta:
        verbose_name = 'Фото типа каюты'
        verbose_name_plural = 'Фото типов кают'
        ordering = ['cabin_type', 'position', 'pk']

    def __str__(self):
        return f'Фото #{self.position} ({self.cabin_type.name})'


# =====================================================================
#  Часть 2 — Выбранная каюта пользователем
# =====================================================================


class CruiseOrderSelectedCabin(models.Model):
    """
    Выбранная каюта, цена и количество туристов (payload: cabin + cabinPrice + adultCount).

    Один к одному с CruiseOrder. Содержит три логические секции:
    1) Количество пассажиров (adult_count)
    2) Конкретная каюта (cabin_*)
    3) Цена и условия (price_*, infoflot_bonus)
    """
    cruise_order = models.OneToOneField(
        CruiseOrder,
        on_delete=models.CASCADE,
        related_name='selected_cabin',
        verbose_name='Заявка на круиз',
    )
    # --- 1. Количество туристов ---
    adult_count = models.PositiveSmallIntegerField(default=1, verbose_name='Кол-во взрослых')
    # --- 2. Выбранная каюта (payload.cabin) ---
    cabin_name = models.CharField(max_length=50, blank=True, verbose_name='Номер каюты')
    cabin_type_id = models.IntegerField(null=True, blank=True, verbose_name='ID типа каюты')
    deck_name = models.CharField(max_length=200, blank=True, verbose_name='Палуба')
    deck_id = models.IntegerField(null=True, blank=True, verbose_name='ID палубы')
    main_places = models.PositiveSmallIntegerField(
        default=0, verbose_name='Основных мест',
    )
    additional_places = models.PositiveSmallIntegerField(
        default=0, verbose_name='Доп. мест',
    )
    # --- 3. Цена (payload.cabinPrice) ---
    cabin_type_name = models.CharField(max_length=300, blank=True, verbose_name='Категория каюты')
    cabin_type_description = models.TextField(blank=True, verbose_name='Описание категории (HTML)')
    cabin_type_position = models.PositiveSmallIntegerField(
        null=True, blank=True, verbose_name='Позиция категории',
    )
    price_default = models.IntegerField(null=True, blank=True, verbose_name='Цена базовая (РУБ)')
    price_adult = models.IntegerField(null=True, blank=True, verbose_name='Цена на взрослого (РУБ)')
    price_default_rub = models.IntegerField(null=True, blank=True, verbose_name='Цена базовая ₽')
    price_default_eur = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True,
        verbose_name='Цена базовая €',
    )
    price_default_usd = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True,
        verbose_name='Цена базовая $',
    )
    price_default_byn = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True,
        verbose_name='Цена базовая BYN',
    )
    price_adult_rub = models.IntegerField(null=True, blank=True, verbose_name='Цена взрослого ₽')
    price_adult_eur = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True,
        verbose_name='Цена взрослого €',
    )
    price_adult_usd = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True,
        verbose_name='Цена взрослого $',
    )
    price_adult_byn = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True,
        verbose_name='Цена взрослого BYN',
    )
    infoflot_bonus = models.IntegerField(null=True, blank=True, verbose_name='Бонус Инфофлот')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Выбранная каюта'
        verbose_name_plural = 'Выбранные каюты'

    def __str__(self):
        return f'Каюта {self.cabin_name} — {self.cabin_type_name}'


class CruiseOrderCabinService(models.Model):
    """
    Удобства/сервисы выбранной каюты (элемент массива cabinPrice.services).

    FK → CruiseOrderSelectedCabin.
    """
    selected_cabin = models.ForeignKey(
        CruiseOrderSelectedCabin,
        on_delete=models.CASCADE,
        related_name='services',
        verbose_name='Выбранная каюта',
    )
    service_id = models.CharField(max_length=50, blank=True, verbose_name='ID сервиса')
    name = models.CharField(max_length=500, verbose_name='Название')
    icon = models.URLField(max_length=1000, blank=True, verbose_name='Иконка (URL)')
    description = models.TextField(blank=True, verbose_name='Описание')
    priority = models.IntegerField(default=0, verbose_name='Приоритет')

    class Meta:
        verbose_name = 'Сервис каюты'
        verbose_name_plural = 'Сервисы каюты'
        ordering = ['selected_cabin', 'priority', 'pk']

    def __str__(self):
        return self.name


# --- Данные перелётов: варианты и сегменты (без контейнера TourOrderFlights) ---


class TourOrderFlight(models.Model):
    """
    Один вариант перелёта (элемент массива flights в TourFlightsOutput).

    Поля: date_forward, date_backward (DateTimeField), price, fuelCharge, isDefault.
    Сегменты обратного перелёта — в TourOrderFlightSegment (один сегмент = одна запись).
    """
    tour_order = models.OneToOneField(
        TourOrder,
        on_delete=models.CASCADE,
        related_name='flight_item',
        null=True,
        blank=True,
        verbose_name='Заявка на тур',
    )
    position = models.PositiveSmallIntegerField(
        default=0,
        verbose_name='Порядок варианта',
    )
    date_forward = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name='Дата и время вылета туда',
    )
    date_backward = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name='Дата и время вылета обратно',
    )
    is_default = models.BooleanField(
        default=False,
        verbose_name='Набор перелётов по умолчанию',
    )
    # Цена (FlightPrice): value + currency вместо JSON
    price_value = models.IntegerField(
        null=True,
        blank=True,
        verbose_name='Цена (значение)',
    )
    price_currency = models.CharField(
        max_length=10,
        blank=True,
        default='RUB',
        verbose_name='Валюта цены',
    )
    # Топливный сбор (FlightPrice): value + currency вместо JSON
    fuel_charge_value = models.IntegerField(
        null=True,
        blank=True,
        verbose_name='Топливный сбор (значение)',
    )
    fuel_charge_currency = models.CharField(
        max_length=10,
        blank=True,
        default='RUB',
        verbose_name='Валюта топливного сбора',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Вариант перелёта'
        verbose_name_plural = 'Варианты перелётов'
        ordering = ['tour_order', 'position', 'pk']

    @property
    def backward(self):
        """
        Массив сегментов в формате API (FlightDirection) для фронта RoomFlights.
        Собирается из связанных TourOrderFlightSegment.
        """
        segments = list(self.segments.order_by('position', 'pk'))
        return [
            {
                'company': {
                    'name': seg.company_name or 'Авиакомпания',
                    'logo': seg.company_logo or '',
                    'thumb': seg.company_logo or '',
                },
                'number': seg.flight_number or '',
                'onDemand': False,
                'departure': {
                    'date': seg.departure_date or '',
                    'time': seg.departure_time or '',
                    'port': {'id': '', 'name': seg.departure_place or '', 'shortName': seg.departure_place or ''},
                },
                'arrival': {
                    'date': seg.arrival_date or '',
                    'time': seg.arrival_time or '',
                    'port': {'id': '', 'name': seg.arrival_place or '', 'shortName': seg.arrival_place or ''},
                },
                'baggage': seg.baggage,
            }
            for seg in segments
        ]

    @property
    def price(self):
        """Словарь в формате API: {value, currency} для сериализации."""
        if self.price_value is None:
            return None
        return {'value': self.price_value, 'currency': self.price_currency or 'RUB'}

    @property
    def fuel_charge(self):
        """Словарь в формате API: {value, currency} для сериализации."""
        if self.fuel_charge_value is None:
            return None
        return {'value': self.fuel_charge_value, 'currency': self.fuel_charge_currency or 'RUB'}

    def __str__(self):
        fwd = self.date_forward.strftime('%d.%m.%Y') if self.date_forward else '—'
        bwd = self.date_backward.strftime('%d.%m.%Y') if self.date_backward else '—'
        return f'{fwd} — {bwd}'


class TourOrderFlightSegment(models.Model):
    """
    Один сегмент перелёта (обратно): дата/время вылета и прилёта, откуда/куда,
    номер рейса, оператор, багаж. Только скалярные поля для админки.
    """
    tour_order_flight = models.ForeignKey(
        TourOrderFlight,
        on_delete=models.CASCADE,
        related_name='segments',
        verbose_name='Вариант перелёта',
    )
    position = models.PositiveSmallIntegerField(
        default=0,
        verbose_name='Порядок сегмента',
    )
    # Дата и время вылета
    departure_date = models.CharField(
        max_length=30,
        blank=True,
        verbose_name='Дата вылета',
    )
    departure_time = models.CharField(
        max_length=20,
        blank=True,
        verbose_name='Время вылета',
    )
    # Дата и время прилёта
    arrival_date = models.CharField(
        max_length=30,
        blank=True,
        verbose_name='Дата прилёта',
    )
    arrival_time = models.CharField(
        max_length=20,
        blank=True,
        verbose_name='Время прилёта',
    )
    # Откуда / куда
    departure_place = models.CharField(
        max_length=200,
        blank=True,
        verbose_name='Откуда (аэропорт/город)',
    )
    arrival_place = models.CharField(
        max_length=200,
        blank=True,
        verbose_name='Куда (аэропорт/город)',
    )
    flight_number = models.CharField(
        max_length=20,
        blank=True,
        verbose_name='Номер рейса',
    )
    company_name = models.CharField(
        max_length=200,
        blank=True,
        verbose_name='Название авиакомпании',
    )
    company_logo = models.URLField(
        max_length=500,
        blank=True,
        verbose_name='Логотип авиакомпании (URL)',
    )
    # Багаж: кг (null/0 — не включён)
    baggage = models.PositiveSmallIntegerField(
        null=True,
        blank=True,
        verbose_name='Багаж (кг), пусто — не включён',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Сегмент перелёта'
        verbose_name_plural = 'Сегменты перелёта'
        ordering = ['tour_order_flight', 'position', 'pk']

    def __str__(self):
        return f'{self.flight_number or "—"} {self.departure_place} → {self.arrival_place}'
