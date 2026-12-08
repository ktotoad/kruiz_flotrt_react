"""
URL configuration для приложения hotels — API по отелям.
"""
from django.urls import path
from .views import HotelsRootView, AvailableHotelsView

app_name = 'hotels'

urlpatterns = [
    path('', HotelsRootView.as_view(), name='hotels-root'),
    path('available-hotels/', AvailableHotelsView.as_view(), name='available-hotels'),
]
