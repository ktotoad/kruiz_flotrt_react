"""
URL configuration for personal app — личный кабинет, авторизация по SMS.
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    RequestSmsCodeView,
    VerifySmsCodeView,
    CurrentUserView,
    UserBonusesView,
    ProfileUpdateView,
    LogoutView,
    SavedPassportViewSet,
)

router = DefaultRouter()
router.register('saved-passports', SavedPassportViewSet, basename='saved-passport')

urlpatterns = [
    path('auth/request-code/', RequestSmsCodeView.as_view(), name='personal-auth-request-code'),
    path('auth/verify-code/', VerifySmsCodeView.as_view(), name='personal-auth-verify-code'),
    path('auth/logout/', LogoutView.as_view(), name='personal-auth-logout'),
    path('me/', CurrentUserView.as_view(), name='personal-me'),
    path('bonuses/', UserBonusesView.as_view(), name='personal-bonuses'),
    path('profile/', ProfileUpdateView.as_view(), name='personal-profile-update'),
    path('', include(router.urls)),
]
