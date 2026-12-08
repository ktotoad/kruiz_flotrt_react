from django.contrib import admin
from django.core.files.base import ContentFile
from django.db import models
import os
from .models import Category, News, FAQ, Page


class DuplicateMixin:
    """
    Миксин для добавления функциональности копирования объектов в Django admin.
    Добавляет:
    - Admin action для массового копирования
    - Поддержку "Save as new" для копирования одного объекта
    - Автоматическую обработку уникальных полей и файлов
    """
    
    # Поля, которые должны быть исключены при копировании (автогенерируемые)
    exclude_on_copy = ['id', 'pk', 'created_at', 'updated_at']
    
    # Поля, которые должны быть изменены при копировании (уникальные)
    unique_fields = []
    
    # Поля-файлы, которые нужно скопировать
    file_fields = []
    
    def get_actions(self, request):
        """Добавляет действие 'duplicate' к списку действий"""
        actions = super().get_actions(request)
        
        def duplicate_action(modeladmin, request, queryset):
            """Admin action для массового копирования выбранных объектов"""
            duplicated_count = 0
            for obj in queryset:
                try:
                    modeladmin._duplicate_object(obj)
                    duplicated_count += 1
                except Exception as e:
                    modeladmin.message_user(
                        request,
                        f'Ошибка при копировании {obj}: {str(e)}',
                        level='ERROR'
                    )
            
            if duplicated_count > 0:
                modeladmin.message_user(
                    request,
                    f'Успешно скопировано объектов: {duplicated_count}',
                    level='SUCCESS'
                )
        
        duplicate_action.short_description = 'Дублировать выбранные объекты'
        
        actions['duplicate_selected'] = (
            duplicate_action,
            'duplicate_selected',
            'Дублировать выбранные объекты'
        )
        return actions
    
    def save_model(self, request, obj, form, change):
        """
        Переопределяем save_model для поддержки "Save as new"
        """
        if '_saveasnew' in request.POST and change:
            # Сохраняем ссылку на оригинальный объект
            original_pk = obj.pk
            original_obj = obj.__class__.objects.get(pk=original_pk)
            
            # Сбрасываем primary key для создания нового объекта
            obj.pk = None
            obj.id = None
            
            # Обрабатываем уникальные поля (если пользователь не изменил их в форме)
            for field_name in self.unique_fields:
                if hasattr(obj, field_name):
                    current_value = getattr(obj, field_name)
                    original_value = getattr(original_obj, field_name)
                    # Если значение не изменилось или совпадает с оригиналом, делаем уникальным
                    if current_value == original_value:
                        setattr(obj, field_name, self._make_unique_value(
                            obj.__class__,
                            field_name,
                            current_value
                        ))
            
            # Обрабатываем файловые поля - копируем файл если он не был изменен
            for field_name in self.file_fields:
                if hasattr(obj, field_name):
                    current_file = getattr(obj, field_name, None)
                    original_file = getattr(original_obj, field_name, None)
                    # Если файл не был изменен в форме, копируем его
                    if original_file and (not current_file or current_file == original_file):
                        new_file = self._copy_file(original_file, field_name)
                        setattr(obj, field_name, new_file)
            
            # Сохраняем объект (Django автоматически обработает остальное)
            super().save_model(request, obj, form, False)  # False = это новый объект
            
            # Копируем many-to-many связи
            model_fields = original_obj._meta.get_fields()
            for field in model_fields:
                if field.many_to_many:
                    field_name = field.name
                    try:
                        m2m_manager = getattr(original_obj, field_name)
                        m2m_values = list(m2m_manager.all())
                        if m2m_values:
                            getattr(obj, field_name).set(m2m_values)
                    except AttributeError:
                        pass
            
            self.message_user(
                request,
                f'Объект "{obj}" успешно скопирован.',
                level='SUCCESS'
            )
        else:
            super().save_model(request, obj, form, change)
    
    def _duplicate_object(self, original_obj, new_obj=None):
        """
        Создает копию объекта с обработкой уникальных полей и файлов
        
        Args:
            original_obj: Исходный объект для копирования
            new_obj: Опционально, новый объект (если уже создан)
        
        Returns:
            Скопированный объект
        """
        if new_obj is None:
            # Создаем новый объект
            new_obj = original_obj.__class__()
            new_obj.pk = None
            new_obj.id = None
        
        # Получаем все поля модели
        model_fields = original_obj._meta.get_fields()
        
        # Сохраняем many-to-many связи для копирования после сохранения
        m2m_data = {}
        
        # Копируем значения полей
        for field in model_fields:
            field_name = field.name
            
            # Пропускаем автогенерируемые поля
            if field_name in self.exclude_on_copy:
                continue
            
            # Сохраняем many-to-many связи для копирования после сохранения
            if field.many_to_many:
                try:
                    m2m_manager = getattr(original_obj, field_name)
                    m2m_values = list(m2m_manager.all())
                    if m2m_values:
                        m2m_data[field_name] = m2m_values
                except AttributeError:
                    pass
                continue
            
            # Пропускаем обратные связи (related_name)
            if field.one_to_many:
                continue
            
            # Обработка файловых полей
            if field_name in self.file_fields or isinstance(field, (models.ImageField, models.FileField)):
                original_file = getattr(original_obj, field_name, None)
                if original_file:
                    # Копируем файл
                    new_file = self._copy_file(original_file, field_name)
                    setattr(new_obj, field_name, new_file)
                continue
            
            # Копируем обычные поля (ForeignKey, CharField, TextField и т.д.)
            try:
                value = getattr(original_obj, field_name)
                setattr(new_obj, field_name, value)
            except AttributeError:
                continue
        
        # Обработка уникальных полей
        for field_name in self.unique_fields:
            if hasattr(new_obj, field_name):
                original_value = getattr(new_obj, field_name)
                setattr(new_obj, field_name, self._make_unique_value(
                    new_obj.__class__,
                    field_name,
                    original_value
                ))
        
        # Сохраняем новый объект
        new_obj.save()
        
        # Копируем many-to-many связи после сохранения
        for field_name, m2m_values in m2m_data.items():
            try:
                getattr(new_obj, field_name).set(m2m_values)
            except AttributeError:
                pass
        
        return new_obj
    
    def _copy_file(self, original_file, field_name):
        """
        Копирует файл и возвращает новый FileField
        
        Args:
            original_file: Исходный файл
            field_name: Имя поля
        
        Returns:
            Новый файл
        """
        if not original_file:
            return None
        
        # Генерируем новое имя файла
        original_name = original_file.name
        name, ext = os.path.splitext(original_name)
        new_name = f"{name}_copy{ext}"
        
        # Читаем содержимое исходного файла
        original_file.open('rb')
        file_content = ContentFile(original_file.read())
        original_file.close()
        
        # Создаем новый файл
        new_file = ContentFile(file_content.read())
        new_file.name = new_name
        
        return new_file
    
    def _make_unique_value(self, model_class, field_name, original_value):
        """
        Создает уникальное значение для поля, добавляя суффикс
        
        Args:
            model_class: Класс модели
            field_name: Имя поля
            original_value: Исходное значение
        
        Returns:
            Уникальное значение
        """
        if not original_value:
            return original_value
        
        base_value = str(original_value)
        counter = 1
        new_value = f"{base_value} (копия)"
        
        # Проверяем уникальность и увеличиваем счетчик при необходимости
        while model_class.objects.filter(**{field_name: new_value}).exists():
            counter += 1
            new_value = f"{base_value} (копия {counter})"
        
        return new_value


@admin.register(Category)
class CategoryAdmin(DuplicateMixin, admin.ModelAdmin):
    """Админ-панель для категорий"""
    list_display = ['id', 'name', 'created_at', 'updated_at']
    list_display_links = ['name']
    search_fields = ['name']
    readonly_fields = ['created_at', 'updated_at']
    save_as = True  # Включаем кнопку "Save as new"
    unique_fields = ['name']  # Поле name уникально


@admin.register(News)
class NewsAdmin(DuplicateMixin, admin.ModelAdmin):
    """Админ-панель для новостей"""
    list_display = ['id', 'title', 'category', 'date', 'is_published', 'created_at']
    list_display_links = ['title']
    list_filter = ['category', 'is_published', 'date', 'created_at']
    search_fields = ['title', 'preview_description', 'seo_title', 'seo_description', 'seo_keywords']
    readonly_fields = ['created_at', 'updated_at']
    save_as = True  # Включаем кнопку "Save as new"
    file_fields = ['photo']  # Поле с файлом для копирования
    fieldsets = (
        ('Основная информация', {
            'fields': ('title', 'photo', 'category', 'date', 'is_published')
        }),
        ('Превью', {
            'fields': ('preview_description',)
        }),
        ('SEO', {
            'fields': ('seo_title', 'seo_description', 'seo_keywords'),
            'classes': ('collapse',)
        }),
        ('Контент', {
            'fields': ('content_blocks',),
            'description': 'Используйте HTML редактор для создания контента страницы. '
                          'Поддерживается форматирование текста, вставка изображений, таблиц и других элементов.'
        }),
        ('Системная информация', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(Page)
class PageAdmin(admin.ModelAdmin):
    """Админ-панель для SEO-данных страниц."""
    list_display = ['page', 'title', 'description', 'keywords']
    list_display_links = ['page']
    search_fields = ['page', 'title', 'description', 'keywords']


@admin.register(FAQ)
class FAQAdmin(DuplicateMixin, admin.ModelAdmin):
    """Админ-панель для вопросов-ответов"""
    list_display = ['id', 'title', 'order', 'is_published', 'created_at', 'updated_at']
    list_display_links = ['title']
    list_filter = ['is_published', 'created_at', 'updated_at']
    search_fields = ['title', 'text']
    readonly_fields = ['created_at', 'updated_at']
    list_editable = ['order', 'is_published']
    save_as = True  # Включаем кнопку "Save as new"
    fieldsets = (
        ('Основная информация', {
            'fields': ('title', 'text', 'order', 'is_published')
        }),
        ('Системная информация', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
