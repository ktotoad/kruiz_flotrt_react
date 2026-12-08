from django.contrib import admin
from .models import Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = [
        'id',
        'tour_order',
        'amount',
        'gateway_status',
        'gateway_order_id',
        'created_at',
    ]
    list_filter = ['gateway_status', 'created_at']
    search_fields = ['gateway_order_id', 'order_number']
    readonly_fields = [
        'order_number',
        'gateway_order_id',
        'form_url',
        'gateway_status',
        'gateway_error_code',
        'gateway_error_message',
        'created_at',
        'updated_at',
    ]
    raw_id_fields = ['tour_order']
