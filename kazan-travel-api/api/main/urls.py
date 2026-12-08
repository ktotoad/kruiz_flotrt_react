"""
URL configuration for main app API endpoints.
"""
from rest_framework.routers import DefaultRouter
from .views import CategoryViewSet, NewsViewSet, FAQViewSet, PageViewSet

# Create a router for ViewSets
router = DefaultRouter()

# Register ViewSets
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'news', NewsViewSet, basename='news')
router.register(r'faq', FAQViewSet, basename='faq')
router.register(r'pages', PageViewSet, basename='page')

urlpatterns = router.urls

