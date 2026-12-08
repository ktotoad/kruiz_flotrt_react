"""URL configuration for payment app — оплата заказов."""
from django.urls import path
from .views import (
    CreatePaymentView,
    OrderPaymentStatusView,
    PaymentStatusView,
    TestPaymentView,
)

app_name = 'payment'

urlpatterns = [
    path('create/', CreatePaymentView.as_view(), name='payment-create'),
    path('testpayment/', TestPaymentView.as_view(), name='payment-test'),
    path('order/<int:order_id>/check-status/', OrderPaymentStatusView.as_view(), name='order-check-status'),
    path('<int:pk>/status/', PaymentStatusView.as_view(), name='payment-status'),
]
