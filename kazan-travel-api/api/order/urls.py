"""
URL configuration for order app — заявки на туры.
"""
from django.urls import path
from .views import (
    CheckoutServiceListView,
    PassportRequirementsCheckView,
    TourOrderCreateView,
    TourOrderListView,
    TourOrderDetailView,
    CruiseOrderCreateView,
    CruiseOrderListView,
    CruiseOrderDetailView,
    UonWebhookView,
)

app_name = 'order'

urlpatterns = [
    path(
        'passport-requirements/',
        PassportRequirementsCheckView.as_view(),
        name='passport-requirements-check',
    ),
    path('checkout-services/', CheckoutServiceListView.as_view(), name='checkout-service-list'),
    path('tours/', TourOrderCreateView.as_view(), name='tour-order-create'),
    path('tours/list/', TourOrderListView.as_view(), name='tour-order-list'),
    path('tours/<int:pk>/', TourOrderDetailView.as_view(), name='tour-order-detail'),
    path('cruises/', CruiseOrderCreateView.as_view(), name='cruise-order-create'),
    path('cruises/list/', CruiseOrderListView.as_view(), name='cruise-order-list'),
    path('cruises/<int:pk>/', CruiseOrderDetailView.as_view(), name='cruise-order-detail'),
    path('uon/webhook/', UonWebhookView.as_view(), name='uon-webhook'),
]
