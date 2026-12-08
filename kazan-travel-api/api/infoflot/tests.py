from unittest.mock import patch

from django.core.cache import cache
from django.test import TestCase, override_settings
from rest_framework.test import APIClient


@override_settings(
    CACHES={
        "default": {
            "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
            "LOCATION": "infoflot-tests",
        }
    }
)
class PointsInRoutesTypeTests(TestCase):
    """type must come from the query string, never a hardcoded river tab."""

    def setUp(self):
        cache.clear()
        self.client = APIClient()

    def test_type_is_required(self):
        response = self.client.get("/api/infoflot/points-in-routes/")
        self.assertEqual(response.status_code, 400)
        self.assertIn("type", response.json().get("error", ""))

    @patch("infoflot.views.InfoflotClient")
    def test_sea_type_is_forwarded(self, mocked_client):
        mocked_client.return_value.get_points_in_routes.return_value = {
            "count": 1,
            "data": [{"id": 1841, "name": "Ааппилатток (Гренландия)"}],
        }
        response = self.client.get(
            "/api/infoflot/points-in-routes/",
            {"type": "seaAsOnMainSite"},
        )
        self.assertEqual(response.status_code, 200)
        mocked_client.return_value.get_points_in_routes.assert_called_once_with(
            type="seaAsOnMainSite"
        )
        self.assertEqual(response.json()["data"][0]["id"], 1841)

    @patch("infoflot.views.InfoflotClient")
    def test_foreign_type_is_forwarded(self, mocked_client):
        mocked_client.return_value.get_points_in_routes.return_value = {
            "count": 0,
            "data": [],
        }
        response = self.client.get(
            "/api/infoflot/points-in-routes/",
            {"type": "riverForeignAsOnMainSite"},
        )
        self.assertEqual(response.status_code, 200)
        mocked_client.return_value.get_points_in_routes.assert_called_once_with(
            type="riverForeignAsOnMainSite"
        )


class InfoflotCorsTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.origin = "https://xn----utbjjici.xn--p1ai"

    def test_get_reflects_origin(self):
        response = self.client.get(
            "/api/infoflot/points-in-routes/",
            HTTP_ORIGIN=self.origin,
        )
        self.assertEqual(
            response.headers.get("Access-Control-Allow-Origin"),
            self.origin,
        )
        self.assertEqual(
            response.headers.get("Access-Control-Allow-Credentials"),
            "false",
        )
        self.assertIn("Origin", response.headers.get("Vary", ""))

    def test_options_preflight(self):
        response = self.client.options(
            "/api/infoflot/cities-departures/",
            HTTP_ORIGIN=self.origin,
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.headers.get("Access-Control-Allow-Origin"),
            self.origin,
        )
        self.assertIn("GET", response.headers.get("Access-Control-Allow-Methods", ""))

    def test_other_api_has_no_infoflot_cors(self):
        response = self.client.get(
            "/not-infoflot/",
            HTTP_ORIGIN=self.origin,
        )
        self.assertNotEqual(
            response.headers.get("Access-Control-Allow-Origin"),
            self.origin,
        )
