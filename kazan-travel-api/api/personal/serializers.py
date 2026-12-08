"""
Сериализаторы приложения personal — запрос/проверка SMS-кода, профиль пользователя.
"""
import re
from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import UserProfile, SMSCode, InternalPassport, ForeignPassport
from .phone_availability import PHONE_TAKEN_MESSAGE, is_phone_taken_by_other

User = get_user_model()


def normalize_phone(value):
    """Нормализация телефона: только цифры, для РФ — начинаем с 7."""
    digits = re.sub(r'\D', '', str(value))
    if not digits:
        return ''
    if len(digits) == 10 and digits.startswith('9'):
        return '7' + digits
    if len(digits) == 11 and digits.startswith('8'):
        return '7' + digits[1:]
    if len(digits) == 11 and digits.startswith('7'):
        return digits
    return digits


class RequestCodeSerializer(serializers.Serializer):
    """Запрос кода для входа по SMS."""
    phone = serializers.CharField(max_length=20, trim_whitespace=True)

    def validate_phone(self, value):
        normalized = normalize_phone(value)
        if len(normalized) < 10:
            raise serializers.ValidationError('Введите корректный номер телефона.')
        return normalized


class VerifyCodeSerializer(serializers.Serializer):
    """Проверка кода и вход."""
    phone = serializers.CharField(max_length=20, trim_whitespace=True)
    code = serializers.CharField(max_length=10, trim_whitespace=True)

    def validate_phone(self, value):
        return normalize_phone(value)


class UserProfileSerializer(serializers.ModelSerializer):
    """Профиль пользователя (для ответа после входа)."""
    class Meta:
        model = UserProfile
        fields = [
            'last_name', 'first_name', 'birth_date', 'gender', 'citizenship',
            'phone', 'email', 'address',
            'passport_series_number', 'passport_issue_date',
            'passport_valid_until', 'passport_issued_by',
        ]
        read_only_fields = fields


class ProfileUpdateSerializer(serializers.ModelSerializer):
    """Обновление профиля пользователя (PATCH)."""
    class Meta:
        model = UserProfile
        fields = [
            'last_name', 'first_name', 'birth_date', 'gender', 'citizenship',
            'phone', 'email', 'address',
            'passport_series_number', 'passport_issue_date',
            'passport_valid_until', 'passport_issued_by',
        ]

    def validate_phone(self, value):
        if not value or not str(value).strip():
            return value or ''
        normalized = normalize_phone(value)
        if len(normalized) < 10:
            raise serializers.ValidationError('Введите корректный номер телефона.')
        request = self.context.get('request')
        user = request.user if request and request.user.is_authenticated else None
        if user and is_phone_taken_by_other(normalized, user):
            raise serializers.ValidationError(PHONE_TAKEN_MESSAGE)
        return normalized

    def validate_citizenship(self, value):
        if value:
            return value.upper()[:10]
        return value or 'RU'

    def validate_gender(self, value):
        if value and value not in ('male', 'female'):
            raise serializers.ValidationError('Укажите пол: male или female.')
        return value or 'male'


class ForeignPassportSerializer(serializers.ModelSerializer):
    """
    Загранпаспорт: ФИО латиницей хранятся в модели (не копируются из внутреннего паспорта).
    Дата рождения и контакты в документе совпадают с личностью — из InternalPassport только для удобства.
    """
    birth_date = serializers.DateField(read_only=True, source='internal_passport.birth_date')
    gender = serializers.CharField(read_only=True, source='internal_passport.gender')
    phone = serializers.CharField(read_only=True, source='internal_passport.phone')
    email = serializers.EmailField(read_only=True, source='internal_passport.email')
    address = serializers.CharField(read_only=True, source='internal_passport.address')

    class Meta:
        model = ForeignPassport
        fields = [
            'id',
            'last_name_latin', 'first_name_latin', 'middle_name_latin',
            'birth_date', 'gender', 'citizenship',
            'phone', 'email', 'address',
            'passport_series_number', 'passport_issue_date',
            'passport_valid_until', 'passport_issued_by',
            'created_at', 'updated_at',
        ]
        read_only_fields = [
            'id',
            'birth_date', 'gender',
            'phone', 'email', 'address',
            'created_at', 'updated_at',
        ]

    def validate_citizenship(self, value):
        if value:
            return value.upper()[:10]
        return value or 'RU'


class InternalPassportSerializer(serializers.ModelSerializer):
    """CRUD для внутренних паспортов текущего пользователя и вложенного заграничного."""
    foreign_passport = ForeignPassportSerializer(required=False, allow_null=True)

    class Meta:
        model = InternalPassport
        fields = [
            'id',
            'last_name', 'first_name', 'birth_date', 'gender', 'citizenship',
            'phone', 'email', 'address',
            'passport_series_number', 'passport_issue_date',
            'passport_valid_until', 'passport_issued_by',
            'foreign_passport',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate_citizenship(self, value):
        if value:
            return value.upper()[:10]
        return value or 'RU'

    def validate_gender(self, value):
        if value and value not in ('male', 'female'):
            raise serializers.ValidationError('Укажите пол: male или female.')
        return value or 'male'

    def create(self, validated_data):
        foreign_data = validated_data.pop('foreign_passport', None)
        internal = InternalPassport.objects.create(**validated_data)
        if foreign_data:
            ForeignPassport.objects.create(internal_passport=internal, **foreign_data)
        return internal

    def update(self, instance, validated_data):
        foreign_data = validated_data.pop('foreign_passport', serializers.empty)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if foreign_data is not serializers.empty:
            if foreign_data is None:
                ForeignPassport.objects.filter(internal_passport=instance).delete()
            elif foreign_data:
                fp, created = ForeignPassport.objects.get_or_create(
                    internal_passport=instance,
                    defaults=foreign_data,
                )
                if not created:
                    for key, value in foreign_data.items():
                        setattr(fp, key, value)
                    fp.save()
        return instance


# Обратная совместимость импортов
SavedPassportSerializer = InternalPassportSerializer


class AuthUserSerializer(serializers.ModelSerializer):
    """Пользователь после успешного входа (id, phone, profile)."""
    profile = UserProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'profile']
        read_only_fields = fields

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data['phone'] = data.pop('username', '')
        return data
