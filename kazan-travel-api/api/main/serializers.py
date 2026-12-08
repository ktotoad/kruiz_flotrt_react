from rest_framework import serializers
from .models import Category, News, FAQ, Page


class CategorySerializer(serializers.ModelSerializer):
    """Сериализатор для категории"""
    
    class Meta:
        model = Category
        fields = ['id', 'name', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class NewsListSerializer(serializers.ModelSerializer):
    """Сериализатор для списка новостей (без полного контента)"""
    category = CategorySerializer(read_only=True)
    category_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    photo_url = serializers.SerializerMethodField()
    
    class Meta:
        model = News
        fields = [
            'id',
            'title',
            'photo',
            'photo_url',
            'date',
            'preview_description',
            'category',
            'category_id',
            'is_published',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'photo_url']
    
    def get_photo_url(self, obj):
        """Возвращает полный URL изображения"""
        if obj.photo:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.photo.url)
            return obj.photo.url
        return None


class NewsDetailSerializer(serializers.ModelSerializer):
    """Сериализатор для детальной страницы новости (с полным контентом)"""
    category = CategorySerializer(read_only=True)
    category_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    content_html = serializers.SerializerMethodField()
    photo_url = serializers.SerializerMethodField()
    
    class Meta:
        model = News
        fields = [
            'id',
            'title',
            'photo',
            'photo_url',
            'date',
            'seo_title',
            'seo_description',
            'seo_keywords',
            'preview_description',
            'category',
            'category_id',
            'content_blocks',
            'content_html',
            'is_published',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'content_html', 'photo_url']
    
    def get_content_html(self, obj):
        """Возвращает HTML контент из CKEditor"""
        return obj.content_blocks if obj.content_blocks else ''
    
    def get_photo_url(self, obj):
        """Возвращает полный URL изображения"""
        if obj.photo:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.photo.url)
            return obj.photo.url
        return None


class FAQSerializer(serializers.ModelSerializer):
    """Сериализатор для FAQ (вопрос-ответ)"""
    text_html = serializers.SerializerMethodField()
    
    class Meta:
        model = FAQ
        fields = [
            'id',
            'title',
            'text',
            'text_html',
            'order',
            'is_published',
            'created_at',
            'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'text_html']
    
    def get_text_html(self, obj):
        """Возвращает HTML контент ответа из CKEditor"""
        return obj.text if obj.text else ''


class PageSerializer(serializers.ModelSerializer):
    """Сериализатор для SEO-данных страницы."""

    class Meta:
        model = Page
        fields = ['page', 'title', 'description', 'keywords']