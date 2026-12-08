"""
Гостевое оформление: User с username guest_* без входа в Django-сессию.
Доступ к заявке — по checkout_access_token (см. checkout_access.py).
Телефон плательщика пишется в профиль гостя; вход по SMS сливает гостя в аккаунт с username=телефон.
"""
import uuid

from django.contrib.auth import get_user_model
from django.db import transaction

from personal.models import InternalPassport, UserProfile
from personal.serializers import normalize_phone

from .models import CruiseOrder, TourOrder, UonLead

User = get_user_model()

GUEST_USERNAME_PREFIX = 'guest_'


def is_guest_account(user) -> bool:
    """Признак гостя по username (объект User из БД, без request)."""
    if not user or not getattr(user, 'pk', None):
        return False
    u = getattr(user, 'username', '') or ''
    return isinstance(u, str) and u.startswith(GUEST_USERNAME_PREFIX)


def is_guest_user(user) -> bool:
    """Пользователь в текущем request — гость (сессия + guest_*). Редко нужен после отказа от гостевого login."""
    return bool(user and user.is_authenticated and is_guest_account(user))


def _profile_field_empty(val) -> bool:
    if val is None:
        return True
    if isinstance(val, str) and not val.strip():
        return True
    return False


def _merge_guest_profile_into(target: UserProfile, source: UserProfile) -> None:
    """Заполняет пустые поля целевого профиля из гостевого (источник затем удаляется)."""
    fields = [
        'last_name', 'first_name', 'birth_date', 'gender', 'citizenship',
        'email', 'address',
        'passport_series_number', 'passport_issue_date',
        'passport_valid_until', 'passport_issued_by',
    ]
    updates = []
    for f in fields:
        src = getattr(source, f)
        dst = getattr(target, f)
        if not _profile_field_empty(src) and _profile_field_empty(dst):
            setattr(target, f, src)
            updates.append(f)
    if _profile_field_empty(target.phone) and not _profile_field_empty(source.phone):
        target.phone = source.phone
        if 'phone' not in updates:
            updates.append('phone')
    if updates:
        target.save(update_fields=updates)


def resolve_user_for_sms_login(normalized_phone: str):
    """
    Пользователь после успешной верификации SMS (номер уже нормализован).

    - Если есть гость с этим телефоном в профиле и ещё нет User(username=phone) —
      гость переименовывается в username=phone.
    - Если гость есть и пользователь с username=phone уже есть — заказы и паспорта
      переносятся на него, профиль дополняется, гость удаляется.
    - Иначе — get_or_create(username=phone).

    Returns:
        tuple[User, bool]: пользователь и флаг «только что создан новый User (не гость и не переименование)»
    """
    with transaction.atomic():
        guest_profile = (
            UserProfile.objects.filter(
                phone=normalized_phone,
                user__username__startswith=GUEST_USERNAME_PREFIX,
            )
            .select_related('user')
            .first()
        )
        phone_user = User.objects.filter(username=normalized_phone).first()

        if guest_profile:
            guest = guest_profile.user
            if phone_user and phone_user.pk != guest.pk:
                target_profile, _ = UserProfile.objects.get_or_create(
                    user=phone_user,
                    defaults={'phone': normalized_phone, 'citizenship': 'RU'},
                )
                _merge_guest_profile_into(target_profile, guest_profile)
                InternalPassport.objects.filter(user=guest).update(user=phone_user)
                TourOrder.objects.filter(user=guest).update(user=phone_user)
                TourOrder.objects.filter(updated_by=guest).update(updated_by=phone_user)
                CruiseOrder.objects.filter(user=guest).update(user=phone_user)
                CruiseOrder.objects.filter(updated_by=guest).update(updated_by=phone_user)
                UonLead.objects.filter(user=guest).update(user=phone_user)
                guest.delete()
                return phone_user, False
            if not phone_user:
                guest.username = normalized_phone
                guest.save(update_fields=['username'])
                return guest, False

        user, created = User.objects.get_or_create(
            username=normalized_phone,
            defaults={'is_active': True},
        )
        return user, created


def create_guest_user_only():
    """
    Создаёт гостя без login() — без Django-сессии.
    """
    username = f'{GUEST_USERNAME_PREFIX}{uuid.uuid4().hex}'
    user = User(username=username, is_active=True)
    user.set_unusable_password()
    user.save()
    UserProfile.objects.create(
        user=user,
        phone='',
        citizenship='RU',
    )
    return user


def resolve_order_user(request):
    """
    POST создания заявки: авторизованный — он же; иначе — новый гость без сессии.
    """
    if request.user.is_authenticated:
        return request.user
    return create_guest_user_only()


def sync_guest_profile_phone_from_payer(order_user, phone_raw: str) -> None:
    """
    После сохранения плательщика: для гостя записать телефон в профиль (если ещё пусто).
    order_user — User-владелец заявки (гость), не обязательно request.user.
    """
    if not is_guest_account(order_user) or not phone_raw:
        return
    normalized = normalize_phone(phone_raw)
    if len(normalized) < 10:
        return
    try:
        profile = order_user.profile
    except UserProfile.DoesNotExist:
        UserProfile.objects.create(
            user=order_user,
            phone=normalized,
            citizenship='RU',
        )
        return
    if profile.phone and profile.phone.strip():
        return
    profile.phone = normalized
    profile.save(update_fields=['phone'])
