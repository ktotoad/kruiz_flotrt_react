"""
URL configuration для приложения infoflot.
"""
from django.urls import path
from .views import (
    PointsInRoutesView,
    CitiesDeparturesView,
    CityDepartureView,
    CityView,
    CruisesView,
    CruiseView,
    CruiseCabinsView,
    ShipView,
    ShipSchemeProxyView,
    SeaCategoriesV2View,
    SeaCabinsView,
    CruiseCabinsSearchView,
)

app_name = 'infoflot'

urlpatterns = [
    path('points-in-routes/', PointsInRoutesView.as_view(), name='points-in-routes'),
    path('cities-departures/', CitiesDeparturesView.as_view(), name='cities-departures'),
    path('cities-departures/<int:city_id>/', CityDepartureView.as_view(), name='city-departure'),
    path('cities/<int:city_id>/', CityView.as_view(), name='city'),
    path('cruises/', CruisesView.as_view(), name='cruises'),
    path('cruises/<int:cruise_id>/', CruiseView.as_view(), name='cruise'),
    path('cruises/SeaCategoriesV2/<int:cruise_id>/', SeaCategoriesV2View.as_view(), name='sea-categories-v2'),
    path('cruises/SeaCabins/<int:cruise_id>/', SeaCabinsView.as_view(), name='sea-cabins'),
    path('cruises/<int:cruise_id>/cabins/search/', CruiseCabinsSearchView.as_view(), name='cruise-cabins-search'),
    path('cruises/<int:cruise_id>/cabins/', CruiseCabinsView.as_view(), name='cruise-cabins'),
    path('ship/<int:ship_id>/', ShipView.as_view(), name='ships'),
    path('ship-scheme/', ShipSchemeProxyView.as_view(), name='ship-scheme'),
]
