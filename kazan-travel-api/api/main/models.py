from django.db import models
from django.utils import timezone
from ckeditor.fields import RichTextField


class Category(models.Model):
    """Категория новостей"""
    name = models.CharField(
        max_length=200,
        verbose_name='Название',
        unique=True
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Дата создания'
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name='Дата обновления'
    )

    class Meta:
        verbose_name = 'Категория'
        verbose_name_plural = 'Категории'
        ordering = ['name']

    def __str__(self):
        return self.name


class News(models.Model):
    """Новость"""
    title = models.CharField(
        max_length=300,
        verbose_name='Название'
    )
    photo = models.ImageField(
        upload_to='news/photos/',
        blank=True,
        null=True,
        verbose_name='Фото',
        help_text='Основное изображение новости'
    )
    date = models.DateTimeField(
        default=timezone.now,
        verbose_name='Дата публикации'
    )
    seo_title = models.CharField(
        max_length=200,
        blank=True,
        null=True,
        verbose_name='SEO Title',
        help_text='Заголовок для поисковых систем (meta title)'
    )
    seo_description = models.TextField(
        max_length=300,
        blank=True,
        null=True,
        verbose_name='SEO Description',
        help_text='Описание для поисковых систем (meta description)'
    )
    seo_keywords = models.CharField(
        max_length=500,
        blank=True,
        null=True,
        verbose_name='SEO Keywords',
        help_text='Ключевые слова для поисковых систем (meta keywords), через запятую'
    )
    preview_description = models.TextField(
        max_length=500,
        verbose_name='Описание превью',
        help_text='Краткое описание для превью новости'
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='news',
        verbose_name='Категория'
    )
    # Конструктор детальной страницы с использованием CKEditor
    content_blocks = RichTextField(
        blank=True,
        null=True,
        verbose_name='Конструктор детальной страницы',
        help_text='Используйте HTML редактор для создания контента страницы'
    )
    is_published = models.BooleanField(
        default=True,
        verbose_name='Опубликовано'
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Дата создания'
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name='Дата обновления'
    )

    class Meta:
        verbose_name = 'Новость'
        verbose_name_plural = 'Новости'
        ordering = ['-date', '-created_at']

    def __str__(self):
        return self.title


class FAQ(models.Model):
    """Часто задаваемые вопросы"""
    title = models.CharField(
        max_length=128,
        verbose_name='Вопрос',
        help_text='Текст вопроса'
    )
    text = RichTextField(
        blank=True,
        null=True,
        verbose_name='Ответ',
        help_text='Подробный ответ на вопрос. Используйте HTML редактор для форматирования'
    )
    order = models.PositiveIntegerField(
        default=0,
        verbose_name='Порядок сортировки',
        help_text='Число для сортировки вопросов (меньше = выше в списке)'
    )
    is_published = models.BooleanField(
        default=True,
        verbose_name='Опубликовано',
        help_text='Отображать вопрос на сайте'
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Дата создания'
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name='Дата обновления'
    )

    class Meta:
        verbose_name = 'Вопрос-ответ'
        verbose_name_plural = 'Вопросы-ответы'
        ordering = ['order', '-created_at']

    def __str__(self):
        return self.title


class Page(models.Model):
    """
    SEO-данные для статических страниц сайта.
    Поле page — идентификатор страницы (путь или slug), например: index, tours, cruises, news, faq.
    """
    page = models.CharField(
        max_length=100,
        unique=True,
        verbose_name='Страница',
        help_text='Идентификатор страницы (index, tours, cruises, news, faq, requisites, favorites, profile, login)'
    )
    title = models.CharField(
        max_length=200,
        blank=True,
        verbose_name='SEO Title',
        help_text='Заголовок для поисковых систем (meta title)'
    )
    description = models.TextField(
        max_length=300,
        blank=True,
        verbose_name='SEO Description',
        help_text='Описание для поисковых систем (meta description)'
    )
    keywords = models.CharField(
        max_length=500,
        blank=True,
        verbose_name='SEO Keywords',
        help_text='Ключевые слова через запятую'
    )

    class Meta:
        verbose_name = 'Страница (SEO)'
        verbose_name_plural = 'Страницы (SEO)'
        ordering = ['page']

    def __str__(self):
        return f'{self.page}: {self.title or "(без заголовка)"}'