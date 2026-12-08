from datetime import date, timedelta
from unittest.mock import patch

from django.core.cache import cache
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from .models import Partner
from .search_service import map_hotels_to_items, safe_http_url
from .validation import parse_search_params


@override_settings(
    CACHES={
        "default": {
            "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
            "LOCATION": "widget-tests",
        }
    }
)
class WidgetApiTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.partner = Partner.objects.create(
            key="test-partner",
            name="Test Partner",
            allowed_origins=["https://partner.example"],
            is_active=True,
            theme="dark",
            max_limit=6,
        )
        self.wildcard = Partner.objects.create(
            key="wildcard-partner",
            name="Wildcard",
            allowed_origins=["*"],
            is_active=True,
        )
        self.disabled = Partner.objects.create(
            key="disabled-partner",
            name="Disabled",
            allowed_origins=["*"],
            is_active=False,
        )

    def _dates(self):
        start = date.today() + timedelta(days=14)
        end = start + timedelta(days=5)
        return start.isoformat(), end.isoformat()

    def test_config_valid_key(self):
        response = self.client.get(
            "/api/widget/v1/config",
            {"key": "test-partner"},
            HTTP_ORIGIN="https://partner.example",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Access-Control-Allow-Origin"], "https://partner.example")
        self.assertEqual(response["Vary"], "Origin")
        body = response.json()
        self.assertEqual(body["partner"]["name"], "Test Partner")
        self.assertEqual(body["theme"], "dark")
        self.assertEqual(body["limit"], 6)
        self.assertNotIn("allowed_origins", body)
        self.assertNotIn("allowedOrigins", body)

    def test_config_unknown_key(self):
        response = self.client.get(
            "/api/widget/v1/config",
            {"key": "no-such-key"},
            HTTP_ORIGIN="https://evil.example",
        )
        self.assertEqual(response.status_code, 401)
        self.assertEqual(response.json()["code"], "unknown_key")
        self.assertEqual(response["Access-Control-Allow-Origin"], "https://evil.example")

    def test_config_disabled_key(self):
        response = self.client.get(
            "/api/widget/v1/config",
            {"key": "disabled-partner"},
            HTTP_ORIGIN="https://anywhere.example",
        )
        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.json()["code"], "disabled_key")

    def test_cors_denied_for_unknown_origin(self):
        response = self.client.get(
            "/api/widget/v1/config",
            {"key": "test-partner"},
            HTTP_ORIGIN="https://not-allowed.example",
        )
        self.assertEqual(response.status_code, 403)
        self.assertEqual(response.json()["code"], "origin_denied")
        self.assertNotIn("Access-Control-Allow-Origin", response)

    def test_cors_preflight_ok(self):
        response = self.client.options(
            "/api/widget/v1/config?key=test-partner",
            HTTP_ORIGIN="https://partner.example",
            HTTP_ACCESS_CONTROL_REQUEST_METHOD="GET",
        )
        self.assertEqual(response.status_code, 204)
        self.assertEqual(response["Access-Control-Allow-Origin"], "https://partner.example")
        self.assertIn("GET", response["Access-Control-Allow-Methods"])

    def test_wildcard_origin_allows_any(self):
        response = self.client.get(
            "/api/widget/v1/config",
            {"key": "wildcard-partner"},
            HTTP_ORIGIN="https://random-site.test",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Access-Control-Allow-Origin"], "https://random-site.test")

    def test_search_validation_missing_fields(self):
        response = self.client.get(
            "/api/widget/v1/tours/search",
            {"key": "test-partner"},
            HTTP_ORIGIN="https://partner.example",
        )
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["code"], "invalid_params")

    def test_search_limit_capped(self):
        parsed, err = parse_search_params(
            {
                "key": "test-partner",
                "departureId": "1",
                "countryId": "2",
                "dateFrom": "2026-06-01",
                "dateTo": "2026-06-10",
                "nightsFrom": "7",
                "nightsTo": "14",
                "adults": "2",
                "limit": "99",
            }
        )
        self.assertIsNone(parsed)
        self.assertIn("limit", err)

    @patch("widget_api.views.search_service.run_widget_search")
    def test_search_success(self, mocked):
        mocked.return_value = {
            "items": [
                {
                    "id": 101,
                    "title": "Hotel Sea",
                    "destination": "Antalya",
                    "nights": 7,
                    "price": 80000,
                    "currency": "RUB",
                    "photo": "https://cdn.example/h.jpg",
                    "url": "https://kuda.ru/tours/101?utm_source=widget",
                }
            ],
            "total": 1,
            "status": "complete",
            "searchId": 55,
            "hasMore": False,
        }
        date_from, date_to = self._dates()
        response = self.client.get(
            "/api/widget/v1/tours/search",
            {
                "key": "test-partner",
                "departureId": "1",
                "countryId": "2",
                "dateFrom": date_from,
                "dateTo": date_to,
                "nightsFrom": "7",
                "nightsTo": "10",
                "adults": "2",
                "limit": "4",
            },
            HTTP_ORIGIN="https://partner.example",
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["items"][0]["title"], "Hotel Sea")
        self.assertEqual(body["searchId"], 55)
        mocked.assert_called_once()

    @patch("widget_api.views.search_service.fetch_departures")
    def test_departures(self, mocked):
        mocked.return_value = [{"id": 1, "name": "Казань"}]
        response = self.client.get(
            "/api/widget/v1/dictionaries/departures",
            {"key": "test-partner"},
            HTTP_ORIGIN="https://partner.example",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["items"][0]["name"], "Казань")

    @patch("widget_api.rate_limit.SEARCH_LIMIT", 2)
    @patch("widget_api.views.SEARCH_LIMIT", 2)
    def test_rate_limit(self):
        from widget_api.rate_limit import check_rate_limit

        self.assertTrue(check_rate_limit("test-partner", "1.2.3.4", bucket="t", limit=2))
        self.assertTrue(check_rate_limit("test-partner", "1.2.3.4", bucket="t", limit=2))
        self.assertFalse(check_rate_limit("test-partner", "1.2.3.4", bucket="t", limit=2))

    def test_safe_http_url_rejects_javascript(self):
        self.assertIsNone(safe_http_url("javascript:alert(1)"))
        self.assertIsNone(safe_http_url("data:text/html,hi"))
        self.assertEqual(safe_http_url("https://cdn.example/a.jpg"), "https://cdn.example/a.jpg")

    def test_map_hotels_skips_unsafe_photo(self):
        hotels = [
            {
                "id": 1,
                "name": "Safe Hotel",
                "picturelink": "javascript:alert(1)",
                "region": {"name": "Antalya"},
                "tours": [{"id": 99, "price": 1000, "nights": 7, "currency": "RUB"}],
            }
        ]
        items = map_hotels_to_items(hotels, "test-partner", offset=0, limit=10)
        self.assertEqual(len(items), 1)
        self.assertIsNone(items[0]["photo"])
        self.assertIn("utm_source=widget", items[0]["url"])
        self.assertIn("utm_medium=test-partner", items[0]["url"])
        self.assertTrue(items[0]["url"].startswith("https://kuda.ru/tours/99"))
