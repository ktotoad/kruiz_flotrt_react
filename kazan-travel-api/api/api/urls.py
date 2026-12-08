"""
URL configuration for api project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularRedocView,
    SpectacularSwaggerView,
)

urlpatterns = [
    path('api/admin/', admin.site.urls),
    
    # CKEditor uploader
    path('api/ckeditor/', include('ckeditor_uploader.urls')),
    
    # Swagger UI documentation endpoints
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
    
    # API routes (to be extended with app-specific routes)
    path('api/tourvisor/', include('tourvisor_api.urls')),
    path('api/infoflot/', include('infoflot.urls')),
    path('api/personal/', include('personal.urls')),
    path('api/order/', include('order.urls')),
    path('api/payment/', include('payment.urls')),
    path('api/manager/', include('manager.urls')),
    path('api/hotels/', include('hotels.urls')),
    path('api/widget/', include('widget_api.urls')),
    # Keep generic /api/ include last, otherwise it will swallow /api/tourvisor/*
    path('api/', include('main.urls')),
]
