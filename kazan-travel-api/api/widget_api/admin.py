from django.contrib import admin

from .models import Partner


@admin.register(Partner)
class PartnerAdmin(admin.ModelAdmin):
    list_display = ["id", "name", "key", "is_active", "theme", "max_limit", "created_at"]
    list_filter = ["is_active", "theme"]
    search_fields = ["name", "key"]
    readonly_fields = ["created_at"]
    fieldsets = (
        (None, {"fields": ("key", "name", "is_active")}),
        ("Доступ", {"fields": ("allowed_origins",)}),
        ("Виджет", {"fields": ("theme", "max_limit")}),
        ("Системная информация", {"fields": ("created_at",), "classes": ("collapse",)}),
    )
