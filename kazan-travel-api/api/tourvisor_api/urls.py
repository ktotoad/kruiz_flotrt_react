"""
URL configuration for tourvisor_api app endpoints.
"""
from django.urls import path
from .views import (
    DeparturesView,
    CountriesView,
    CurrenciesView,
    HotelGroupServicesView,
    HotelTypesView,
    MealsView,
    OperatorsView,
    RegionsView,
    HotelsView,
    HotelDetailView,
    TourSearchView,
    TourSearchResultsView,
    TourSearchStatusView,
    TourSearchContinueView,
    TourDetailView,
    TourFlightsView,
)

app_name = 'tourvisor_api'

urlpatterns = [
    path('departures/', DeparturesView.as_view(), name='departures'),
    path('countries/', CountriesView.as_view(), name='countries'),
    path('currencies/', CurrenciesView.as_view(), name='currencies'),
    path('hotel-group-services/', HotelGroupServicesView.as_view(), name='hotel-group-services'),
    path('hotel-types/', HotelTypesView.as_view(), name='hotel-types'),
    path('meals/', MealsView.as_view(), name='meals'),
    path('operators/', OperatorsView.as_view(), name='operators'),
    path('regions/', RegionsView.as_view(), name='regions'),
    path('hotels/', HotelsView.as_view(), name='hotels'),
    path('hotels/<int:hotel_id>/', HotelDetailView.as_view(), name='hotel-detail'),
    path('tours/search/', TourSearchView.as_view(), name='tour-search'),
    path('tours/search/<int:search_id>/', TourSearchResultsView.as_view(), name='tour-search-results'),
    path('tours/search/<int:search_id>/status/', TourSearchStatusView.as_view(), name='tour-search-status'),
    path('tours/search/<int:search_id>/continue/', TourSearchContinueView.as_view(), name='tour-search-continue'),
    path('tours/<int:tour_id>/', TourDetailView.as_view(), name='tour-detail'),
    path('tours/<int:tour_id>/flights/', TourFlightsView.as_view(), name='tour-flights'),
]
