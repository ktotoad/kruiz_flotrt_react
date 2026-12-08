"""
Модель оплаты — связь с TourOrder, статус из платёжного шлюза (Альфа-банк),
идентификаторы шлюза, сумма, URL формы оплаты.
"""
import uuid

from django.conf import settings
from django.contrib.contenttypes.fields import GenericForeignKey
from django.contrib.contenttypes.models import ContentType
from django.db import models


class Payment(models.Model):
    """
    Запись об оплате заказа через эквайринг (Альфа-банк, одностадийная схема).

    Жизненный цикл:
    1. Создаётся со статусом REGISTERED после успешного register.do в шлюзе.
    2. После редиректа пользователя обратно — вызов getOrderStatusExtended.do
       обновляет gateway_status и, если оплата прошла, меняет status заказа.
    """

    class GatewayStatus(models.IntegerChoices):
        """Значения поля OrderStatus шлюза Альфа-банка."""
        REGISTERED = 0, 'Зарегистрирован, не оплачен'
        HOLD = 1, 'Сумма захолдирована (двухстадийный)'
        PAID = 2, 'Полная авторизация проведена'
        CANCELLED = 3, 'Авторизация отменена'
        REFUNDED = 4, 'Проведён возврат'
        ACS_AUTH = 5, 'Авторизация через ACS'
        DECLINED = 6, 'Авторизация отклонена'

    GATEWAY_STATUS_TO_ORDER_STATUS = {
        GatewayStatus.PAID: 'active',
        GatewayStatus.CANCELLED: 'cancelled',
        GatewayStatus.DECLINED: 'cancelled',
        GatewayStatus.REFUNDED: 'cancelled',
    }

    order_number = models.UUIDField(
        default=uuid.uuid4,
        unique=True,
        editable=False,
        verbose_name='Номер заказа в нашей системе (orderNumber)',
        help_text='Уникальный идентификатор, передаётся в шлюз при регистрации.',
    )
    # Универсальная ссылка на заказ (TourOrder, CruiseOrder и т.п.)
    order_content_type = models.ForeignKey(
        ContentType,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name='payments',
        verbose_name='Тип заказа',
    )
    order_object_id = models.PositiveBigIntegerField(
        null=True,
        blank=True,
        db_index=True,
        verbose_name='ID заказа',
    )
    order = GenericForeignKey('order_content_type', 'order_object_id')

    # Backward-compat: старое поле для туров (будет заполнено миграцией).
    tour_order = models.ForeignKey(
        'order.TourOrder',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='payments',
        verbose_name='Заявка на тур (deprecated)',
    )
    amount = models.PositiveIntegerField(
        verbose_name='Сумма в копейках',
        help_text='Передаётся в шлюз как amount (в минимальных единицах валюты).',
    )
    gateway_order_id = models.CharField(
        max_length=64,
        blank=True,
        default='',
        db_index=True,
        verbose_name='orderId в шлюзе',
        help_text='Возвращается шлюзом при register.do.',
    )
    form_url = models.URLField(
        max_length=512,
        blank=True,
        default='',
        verbose_name='URL платёжной формы',
        help_text='Возвращается шлюзом при register.do. Фронт делает redirect.',
    )
    gateway_status = models.SmallIntegerField(
        choices=GatewayStatus.choices,
        default=GatewayStatus.REGISTERED,
        verbose_name='Статус в шлюзе (OrderStatus)',
    )
    gateway_error_code = models.CharField(
        max_length=10,
        blank=True,
        default='',
        verbose_name='Код ошибки шлюза',
    )
    gateway_error_message = models.CharField(
        max_length=512,
        blank=True,
        default='',
        verbose_name='Сообщение об ошибке шлюза',
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name='Создан')
    updated_at = models.DateTimeField(auto_now=True, verbose_name='Обновлён')

    class Meta:
        verbose_name = 'Оплата'
        verbose_name_plural = 'Оплаты'
        ordering = ['-created_at']

    def __str__(self):
        order_id = self.order_object_id or self.tour_order_id
        return (
            f'Оплата #{self.pk} '
            f'(заказ #{order_id}, '
            f'{self.get_gateway_status_display()})'
        )

    @property
    def is_paid(self):
        return self.gateway_status == self.GatewayStatus.PAID
