"""
URL-маршруты панели менеджера. Префикс: /api/manager/

- Туры: список и детальная страница заявок на туры (TourOrder).
- Круизы: список и детальная страница заявок на круизы (CruiseOrder).
"""
from django.urls import path
from django.views.generic import RedirectView

from .views import (
    CruiseOrderDetailView,
    CruiseOrderListView,
    TourOrderDetailView,
    TourOrderListView,
)

app_name = 'manager'

urlpatterns = [
    path('', RedirectView.as_view(pattern_name='manager:tour-order-list', permanent=False)),
    path('tours/', TourOrderListView.as_view(), name='tour-order-list'),
    path('tours/order/<int:pk>/', TourOrderDetailView.as_view(), name='tour-order-detail'),
    path('cruises/', CruiseOrderListView.as_view(), name='cruise-order-list'),
    path('cruises/order/<int:pk>/', CruiseOrderDetailView.as_view(), name='cruise-order-detail'),
]
