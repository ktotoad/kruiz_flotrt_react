"""
Проверка уникальности телефона для аккаунтов: логин по SMS (username = телефон) и UserProfile.phone.
"""
from django.contrib.auth import get_user_model

from .models import UserProfile

User = get_user_model()

PHONE_TAKEN_MESSAGE = (
    'Этот номер телефона уже привязан к другому аккаунту. '
    'Войдите с этим номером или укажите другой телефон.'
)


def is_phone_taken_by_other(normalized_phone: str, current_user) -> bool:
    """
    normalized_phone — только цифры (после normalize_phone), длина >= 10.

    Возвращает True, если номер уже занят другим пользователем (не current_user):
    - есть User с username = номеру (вход по SMS),
    - или есть UserProfile с этим phone у другого пользователя.
    """
    if not normalized_phone or len(normalized_phone) < 10:
        return False
    if not current_user or not getattr(current_user, 'pk', None):
        return False

    if User.objects.filter(username=normalized_phone).exclude(pk=current_user.pk).exists():
        return True

    if UserProfile.objects.filter(phone=normalized_phone).exclude(user=current_user).exists():
        return True

    return False
