"""
Представления приложения personal — авторизация по SMS (фейковая отправка: код в ответе / консоль на фронте).
"""
import random
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.utils import timezone

from order.guest import resolve_user_for_sms_login
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from rest_framework import viewsets

from .models import UserProfile, SMSCode, InternalPassport
from order.services import fetch_uon_bcard_bonus_by_user

from .serializers import (
    RequestCodeSerializer,
    VerifyCodeSerializer,
    AuthUserSerializer,
    ProfileUpdateSerializer,
    SavedPassportSerializer,
)

User = get_user_model()

CODE_LENGTH = 4
CODE_EXPIRE_MINUTES = 5


def _generate_code():
    """Генерирует числовой код заданной длины."""
    return ''.join(str(random.randint(0, 9)) for _ in range(CODE_LENGTH))


class RequestSmsCodeView(APIView):
    """
    POST: запрос кода для входа по SMS.
    Реальный код сохраняется в БД. В ответе возвращается код для dev (фронт пишет его в консоль).
    """
    permission_classes = []
    authentication_classes = []

    def post(self, request):
        serializer = RequestCodeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        phone = serializer.validated_data['phone']

        code = _generate_code()
        expires_at = timezone.now() + timedelta(minutes=CODE_EXPIRE_MINUTES)
        SMSCode.objects.create(phone=phone, code=code, expires_at=expires_at)

        return Response({
            'detail': 'Код отправлен.',
            'code': code,
        }, status=status.HTTP_200_OK)


class VerifySmsCodeView(APIView):
    """
    POST: проверка кода и вход.
    При успехе — User (username=phone) и Profile; если до этого был гость с тем же телефоном
    в профиле (оформление без входа), заказы и данные профиля переносятся на этого пользователя.
    """
    permission_classes = []
    authentication_classes = []

    def post(self, request):
        serializer = VerifyCodeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        phone = serializer.validated_data['phone']
        code = serializer.validated_data['code'].strip()

        now = timezone.now()
        sms = (
            SMSCode.objects.filter(
                phone=phone,
                code=code,
                expires_at__gt=now,
                is_used=False,
            )
            .order_by('-created_at')
            .first()
        )
        if not sms:
            return Response(
                {'detail': 'Неверный или просроченный код.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        sms.is_used = True
        sms.save(update_fields=['is_used'])

        user, created = resolve_user_for_sms_login(phone)
        if created:
            user.set_unusable_password()
            user.save()

        profile, _ = UserProfile.objects.get_or_create(
            user=user,
            defaults={'phone': phone, 'citizenship': 'RU'},
        )
        if profile.phone != phone:
            profile.phone = phone
            profile.save(update_fields=['phone'])

        from django.contrib.auth import login
        login(request, user, backend='django.contrib.auth.backends.ModelBackend')

        return Response({
            'user': AuthUserSerializer(user).data,
        }, status=status.HTTP_200_OK)


class CurrentUserView(APIView):
    """
    GET: текущий авторизованный пользователь и профиль.
    Требует сессию (SessionAuthentication). При отсутствии авторизации — 401.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({
            'user': AuthUserSerializer(request.user).data,
        }, status=status.HTTP_200_OK)


class UserBonusesView(APIView):
    """
    GET: бонусы клиента из U-ON (bcard-bonus-by-user) по UserProfile.uon_client_id.
    Без uon_client_id внешний запрос не выполняется.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        try:
            profile = request.user.profile
        except UserProfile.DoesNotExist:
            return Response(
                {'balance': 0, 'raw': None, 'detail': 'Профиль не найден.'},
                status=status.HTTP_200_OK,
            )

        if profile.uon_client_id is None:
            return Response(
                {
                    'balance': 0,
                    'raw': None,
                    'detail': 'Нет привязки к клиенту U-ON (бонусы появятся после оформления заказа).',
                },
                status=status.HTTP_200_OK,
            )

        result = fetch_uon_bcard_bonus_by_user(profile.uon_client_id)
        payload = {
            'balance': result.get('balance', 0),
            'raw': result.get('raw'),
        }
        if not result['ok']:
            payload['detail'] = result.get('error') or 'Не удалось получить бонусы'
        return Response(payload, status=status.HTTP_200_OK)


class ProfileUpdateView(APIView):
    """
    PATCH: обновление профиля текущего пользователя.
    Сохраняет данные в БД. Частичное обновление (partial) поддерживается.
    """
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        profile = request.user.profile
        serializer = ProfileUpdateSerializer(
            profile,
            data=request.data,
            partial=True,
            context={'request': request},
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)


class SavedPassportViewSet(viewsets.ModelViewSet):
    """
    CRUD для сохранённых паспортов текущего пользователя.
    GET    /saved-passports/         — список
    POST   /saved-passports/         — создать
    GET    /saved-passports/{id}/    — детали
    PATCH  /saved-passports/{id}/    — обновить
    DELETE /saved-passports/{id}/    — удалить
    """
    serializer_class = SavedPassportSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            InternalPassport.objects.filter(user=self.request.user)
            .select_related('foreign_passport', 'foreign_passport__internal_passport')
        )

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class LogoutView(APIView):
    """
    POST: выход из аккаунта — убиваем Django-сессию.
    Доступен только авторизованным пользователям.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        from django.contrib.auth import logout
        logout(request)
        return Response({'detail': 'Вы вышли из аккаунта.'}, status=status.HTTP_200_OK)
