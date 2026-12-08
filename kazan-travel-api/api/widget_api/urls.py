from django.urls import path

from .views import ConfigView, CountriesView, DeparturesView, SearchView

app_name = "widget_api"

urlpatterns = [
    path("v1/config", ConfigView.as_view(), name="config"),
    path("v1/tours/search", SearchView.as_view(), name="tours-search"),
    path("v1/dictionaries/departures", DeparturesView.as_view(), name="departures"),
    path("v1/dictionaries/countries", CountriesView.as_view(), name="countries"),
]
