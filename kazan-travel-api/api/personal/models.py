"""
Модели приложения personal — личный кабинет покупателя, авторизация по SMS.
"""
from django.conf import settings
from django.db import models


class UserProfile(models.Model):
    """
    Профиль покупателя: личные данные и паспорт (РФ).
    Связан с User (django.contrib.auth) через OneToOne.
    Поля: Фамилия, Имя, Дата рождения, Гражданство, Телефон, Email, Адрес;
    паспорт РФ: серия и номер, дата выдачи, действует до, кем выдан.
    """
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='profile',
        verbose_name='Пользователь',
    )
    # Личные данные
    last_name = models.CharField(
        max_length=150,
        blank=True,
        verbose_name='Фамилия',
    )
    first_name = models.CharField(
        max_length=150,
        blank=True,
        verbose_name='Имя',
    )
    birth_date = models.DateField(
        null=True,
        blank=True,
        verbose_name='Дата рождения',
    )
    GENDER_MALE = 'male'
    GENDER_FEMALE = 'female'
    GENDER_CHOICES = [
        (GENDER_MALE, 'Мужчина'),
        (GENDER_FEMALE, 'Женщина'),
    ]
    gender = models.CharField(
        max_length=10,
        choices=GENDER_CHOICES,
        blank=True,
        default=GENDER_MALE,
        verbose_name='Пол',
    )
    citizenship = models.CharField(
        max_length=10,
        blank=True,
        default='RU',
        verbose_name='Гражданство (код страны)',
        help_text='Пока только Россия (RU)',
    )
    phone = models.CharField(
        max_length=20,
        blank=True,
        default='',
        verbose_name='Номер телефона',
        help_text='Основной контакт для входа по SMS',
    )
    email = models.EmailField(
        blank=True,
        verbose_name='Электронная почта',
    )
    address = models.CharField(
        max_length=500,
        blank=True,
        verbose_name='Адрес проживания',
    )
    # Паспорт РФ
    passport_series_number = models.CharField(
        max_length=20,
        blank=True,
        verbose_name='Серия и номер паспорта',
    )
    passport_issue_date = models.DateField(
        null=True,
        blank=True,
        verbose_name='Дата выдачи паспорта',
    )
    passport_valid_until = models.DateField(
        null=True,
        blank=True,
        verbose_name='Паспорт действует до',
    )
    passport_issued_by = models.CharField(
        max_length=500,
        blank=True,
        verbose_name='Кем выдан паспорт',
    )
    uon_client_id = models.IntegerField(
        null=True,
        blank=True,
        verbose_name='ID клиента в UON',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Профиль пользователя'
        verbose_name_plural = 'Профили пользователей'

    def __str__(self):
        return f'{self.last_name} {self.first_name} ({self.phone})'


class InternalPassport(models.Model):
    """
    Внутренний (основной) сохранённый паспорт пользователя.
    У одного пользователя может быть несколько записей (свой, жены, ребёнка и т.д.).
    К записи опционально привязывается заграничный паспорт (ForeignPassport).
    Набор полей по смыслу совпадает с AbstractOrderPayer (order/models.py).
    """
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='saved_passports',
        verbose_name='Пользователь',
    )
    last_name = models.CharField(max_length=150, blank=True, verbose_name='Фамилия')
    first_name = models.CharField(max_length=150, blank=True, verbose_name='Имя')
    birth_date = models.DateField(null=True, blank=True, verbose_name='Дата рождения')
    GENDER_MALE = 'male'
    GENDER_FEMALE = 'female'
    GENDER_CHOICES = [
        (GENDER_MALE, 'Мужчина'),
        (GENDER_FEMALE, 'Женщина'),
    ]
    gender = models.CharField(
        max_length=10,
        choices=GENDER_CHOICES,
        blank=True,
        default=GENDER_MALE,
        verbose_name='Пол',
    )
    citizenship = models.CharField(
        max_length=10,
        blank=True,
        default='RU',
        verbose_name='Гражданство (код страны)',
    )
    phone = models.CharField(max_length=20, blank=True, verbose_name='Номер телефона')
    email = models.EmailField(blank=True, verbose_name='Электронная почта')
    address = models.CharField(max_length=500, blank=True, verbose_name='Адрес проживания')
    passport_series_number = models.CharField(
        max_length=20,
        blank=True,
        verbose_name='Серия и номер паспорта',
    )
    passport_issue_date = models.DateField(
        null=True,
        blank=True,
        verbose_name='Дата выдачи паспорта',
    )
    passport_valid_until = models.DateField(
        null=True,
        blank=True,
        verbose_name='Паспорт действует до',
    )
    passport_issued_by = models.CharField(
        max_length=500,
        blank=True,
        verbose_name='Кем выдан паспорт',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Внутренний паспорт'
        verbose_name_plural = 'Внутренние паспорта'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.last_name} {self.first_name} — {self.passport_series_number}'


class ForeignPassport(models.Model):
    """
    Заграничный паспорт: связь с внутренним паспортом (OneToOne).
    ФИО в заграндокументе — латиницей, отдельно от кириллицы во внутреннем паспорте.
    """
    internal_passport = models.OneToOneField(
        InternalPassport,
        on_delete=models.CASCADE,
        related_name='foreign_passport',
        verbose_name='Внутренний паспорт',
    )
    last_name_latin = models.CharField(
        max_length=150,
        blank=True,
        verbose_name='Фамилия (латиница, как в загранпаспорте)',
    )
    first_name_latin = models.CharField(
        max_length=150,
        blank=True,
        verbose_name='Имя (латиница, как в загранпаспорте)',
    )
    middle_name_latin = models.CharField(
        max_length=150,
        blank=True,
        verbose_name='Отчество (латиница, как в загранпаспорте)',
    )
    citizenship = models.CharField(
        max_length=10,
        blank=True,
        default='RU',
        verbose_name='Гражданство (в заграндокументе)',
    )
    passport_series_number = models.CharField(
        max_length=20,
        blank=True,
        verbose_name='Серия и номер загранпаспорта',
    )
    passport_issue_date = models.DateField(
        null=True,
        blank=True,
        verbose_name='Дата выдачи загранпаспорта',
    )
    passport_valid_until = models.DateField(
        null=True,
        blank=True,
        verbose_name='Загранпаспорт действует до',
    )
    passport_issued_by = models.CharField(
        max_length=500,
        blank=True,
        verbose_name='Кем выдан загранпаспорт',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Заграничный паспорт'
        verbose_name_plural = 'Заграничные паспорта'
        ordering = ['-created_at']


class SMSCode(models.Model):
    """
    Код подтверждения для входа по SMS.
    Реальный код сохраняется в БД; отправка в SMS не выполняется
    (для dev — код возвращается в ответе и выводится в консоль JS на фронте).
    """
    phone = models.CharField(
        max_length=20,
        db_index=True,
        verbose_name='Номер телефона',
    )
    code = models.CharField(
        max_length=10,
        verbose_name='Код',
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Создан',
    )
    expires_at = models.DateTimeField(
        verbose_name='Действует до',
    )
    is_used = models.BooleanField(
        default=False,
        verbose_name='Использован',
    )

    class Meta:
        verbose_name = 'SMS-код входа'
        verbose_name_plural = 'SMS-коды входа'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.phone} ***'
