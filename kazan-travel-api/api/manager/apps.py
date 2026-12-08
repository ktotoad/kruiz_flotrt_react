"""
Приложение панели менеджера — просмотр заявок и связанных данных (только Django, без React).
"""
from django.apps import AppConfig


class ManagerConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'manager'
    verbose_name = 'Панель менеджера'
