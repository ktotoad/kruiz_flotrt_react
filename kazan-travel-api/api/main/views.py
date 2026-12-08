from rest_framework import viewsets, filters
from .models import Category, News, FAQ, Page
from .serializers import (
    CategorySerializer,
    NewsListSerializer,
    NewsDetailSerializer,
    FAQSerializer,
    PageSerializer,
)


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet для категорий новостей.
    Только чтение (list и retrieve).
    """
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name']
    ordering_fields = ['name', 'created_at']
    ordering = ['name']


class NewsViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet для новостей.
    Только чтение (list и retrieve).
    """
    queryset = News.objects.filter(is_published=True).select_related('category') 

    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'preview_description']
    ordering_fields = ['date', 'created_at', 'title']
    ordering = ['-date', '-created_at']

    def get_serializer_class(self):
        """
        Используем разные сериализаторы для list и retrieve.
        Для списка - без полного контента, для детальной страницы - с контентом.
        """
        if self.action == 'retrieve':
            return NewsDetailSerializer
        return NewsListSerializer

    def get_queryset(self):
        """
        Возвращает опубликованные новости.
        Можно фильтровать по категории через query параметр: ?category=<id>
        """
        queryset = super().get_queryset()
        category_id = self.request.query_params.get('category', None)
        if category_id:
            try:
                queryset = queryset.filter(category_id=int(category_id))
            except (ValueError, TypeError):
                pass
        return queryset


class FAQViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet для FAQ (вопросы-ответы).
    Только чтение (list и retrieve).
    """
    queryset = FAQ.objects.filter(is_published=True)
    serializer_class = FAQSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'text']
    ordering_fields = ['order', 'created_at']
    ordering = ['order', '-created_at']


class PageViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet для SEO-данных страниц.
    Получение по идентификатору: GET /api/pages/{page}/ (например /api/pages/index/)
    """
    queryset = Page.objects.all()
    serializer_class = PageSerializer
    lookup_field = 'page'
    lookup_value_regex = '[^/]+'
