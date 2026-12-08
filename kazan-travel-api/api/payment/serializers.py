"""
Сериализаторы приложения payment.

- CreatePaymentSerializer: входные данные для создания оплаты.
- PaymentSerializer: полное представление Payment для ответов API.
"""
from rest_framework import serializers

from .models import Payment


class CreatePaymentSerializer(serializers.Serializer):
    """Входные данные для создания оплаты. Сумма и return_url берутся из заказа."""
    tour_order_id = serializers.IntegerField(
        required=False,
        help_text='PK заявки на тур (TourOrder).',
    )
    cruise_order_id = serializers.IntegerField(
        required=False,
        help_text='PK заявки на круиз (CruiseOrder).',
    )
    checkout_token = serializers.CharField(
        required=False,
        allow_blank=True,
        help_text='Токен гостевого оформления (если нет сессии владельца).',
    )

    def validate(self, attrs):
        tour_id = attrs.get('tour_order_id')
        cruise_id = attrs.get('cruise_order_id')
        if bool(tour_id) == bool(cruise_id):
            raise serializers.ValidationError(
                'Нужно указать ровно одно поле: tour_order_id или cruise_order_id.'
            )
        return attrs


class PaymentSerializer(serializers.ModelSerializer):
    """Представление Payment для ответов API."""
    gateway_status_display = serializers.CharField(
        source='get_gateway_status_display',
        read_only=True,
    )
    is_paid = serializers.BooleanField(read_only=True)

    class Meta:
        model = Payment
        fields = [
            'id',
            'order_number',
            'tour_order_id',
            'order_content_type',
            'order_object_id',
            'amount',
            'gateway_order_id',
            'form_url',
            'gateway_status',
            'gateway_status_display',
            'gateway_error_code',
            'gateway_error_message',
            'is_paid',
            'created_at',
            'updated_at',
        ]
        read_only_fields = fields
