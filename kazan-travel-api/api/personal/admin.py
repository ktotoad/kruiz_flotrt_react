"""
Админ-панель приложения personal — профили пользователей, SMS-коды, сохранённые паспорта.
"""
from django.contrib import admin
from .models import UserProfile, SMSCode, InternalPassport, ForeignPassport


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    """Профили пользователей (покупатели)."""
    list_display = ['id', 'user', 'last_name', 'first_name', 'phone', 'email', 'created_at']
    list_display_links = ['user']
    search_fields = ['phone', 'email', 'last_name', 'first_name']
    readonly_fields = ['created_at', 'updated_at']
    fieldsets = (
        ('Пользователь', {'fields': ('user', 'phone', 'uon_client_id')}),
        ('Личные данные', {
            'fields': ('last_name', 'first_name', 'birth_date', 'gender', 'citizenship', 'email', 'address'),
        }),
        ('Паспорт РФ', {
            'fields': (
                'passport_series_number',
                'passport_issue_date',
                'passport_valid_until',
                'passport_issued_by',
            ),
        }),
        ('Системная информация', {'fields': ('created_at', 'updated_at'), 'classes': ('collapse',)}),
    )


class ForeignPassportInline(admin.StackedInline):
    """Реквизиты загранпаспорта (личные данные — во внутреннем паспорте)."""
    model = ForeignPassport
    fk_name = 'internal_passport'
    extra = 0
    max_num = 1
    readonly_fields = ['created_at', 'updated_at']
    fieldsets = (
        ('Заграничный паспорт', {
            'fields': (
                'last_name_latin',
                'first_name_latin',
                'middle_name_latin',
                'citizenship',
                'passport_series_number',
                'passport_issue_date',
                'passport_valid_until',
                'passport_issued_by',
            ),
        }),
        ('Системная информация', {'fields': ('created_at', 'updated_at'), 'classes': ('collapse',)}),
    )


@admin.register(InternalPassport)
class InternalPassportAdmin(admin.ModelAdmin):
    """Внутренние паспорта пользователей и привязанный заграничный."""
    inlines = [ForeignPassportInline]
    list_display = ['id', 'user', 'last_name', 'first_name', 'passport_series_number', 'created_at']
    list_display_links = ['id', 'last_name']
    search_fields = ['last_name', 'first_name', 'passport_series_number', 'user__username']
    list_filter = ['gender', 'citizenship']
    readonly_fields = ['created_at', 'updated_at']
    fieldsets = (
        ('Пользователь', {'fields': ('user',)}),
        ('Личные данные', {
            'fields': ('last_name', 'first_name', 'birth_date', 'gender', 'citizenship',
                       'phone', 'email', 'address'),
        }),
        ('Внутренний паспорт', {
            'fields': ('passport_series_number', 'passport_issue_date',
                       'passport_valid_until', 'passport_issued_by'),
        }),
        ('Системная информация', {'fields': ('created_at', 'updated_at'), 'classes': ('collapse',)}),
    )


@admin.register(SMSCode)
class SMSCodeAdmin(admin.ModelAdmin):
    """SMS-коды входа (только просмотр)."""
    list_display = ['id', 'phone', 'code', 'created_at', 'expires_at', 'is_used']
    list_filter = ['is_used', 'created_at']
    search_fields = ['phone']
    readonly_fields = ['phone', 'code', 'created_at', 'expires_at', 'is_used']
