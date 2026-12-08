from django.test import Client, TestCase


class OrderWidgetCorsTests(TestCase):
    origin = "https://xn----utbjjici.xn--p1ai"

    def setUp(self):
        self.csrf_client = Client(enforce_csrf_checks=True)

    def test_preflight_allows_partner_origin(self):
        response = self.csrf_client.options(
            "/api/order/cruises/",
            HTTP_ORIGIN=self.origin,
            HTTP_ACCESS_CONTROL_REQUEST_METHOD="POST",
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.headers.get("Access-Control-Allow-Origin"), self.origin)
        self.assertIn("POST", response.headers.get("Access-Control-Allow-Methods", ""))
        self.assertIn("Content-Type", response.headers.get("Access-Control-Allow-Headers", ""))

    def test_post_without_csrf_is_not_blocked_for_widget(self):
        response = self.csrf_client.post(
            "/api/order/cruises/",
            data={"cruise": {}},
            content_type="application/json",
            HTTP_ORIGIN=self.origin,
        )
        self.assertNotEqual(response.status_code, 403)
        self.assertEqual(response.headers.get("Access-Control-Allow-Origin"), self.origin)
