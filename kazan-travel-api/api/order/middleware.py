"""CORS для оформления круиза из виджета на чужом сайте.

Браузер на сайте партнёра вызывает /api/order/ и /api/payment/ на нашем домене.
Токен Infoflot по-прежнему не отдаётся наружу.
"""

import re

from django.http import HttpResponse

_PATHS = ("/api/order/", "/api/payment/")
_ORIGIN = re.compile(r"^https?://[A-Za-z0-9.\-]+(?::\d+)?$")
_METHODS = frozenset({"GET", "HEAD", "POST", "PATCH", "DELETE", "OPTIONS"})


class OrderCorsMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if not request.path.startswith(_PATHS):
            return self.get_response(request)

        if request.method == "OPTIONS":
            response = HttpResponse(status=200)
        else:
            response = self.get_response(request)

        if request.method not in _METHODS:
            return response

        origin = request.META.get("HTTP_ORIGIN", "")
        if not _ORIGIN.match(origin):
            return response

        response["Access-Control-Allow-Origin"] = origin
        response["Access-Control-Allow-Methods"] = "GET, POST, PATCH, DELETE, OPTIONS"
        response["Access-Control-Allow-Headers"] = "Content-Type, Accept, X-CSRFToken, X-Checkout-Token"
        response["Access-Control-Max-Age"] = "86400"
        response["Access-Control-Allow-Credentials"] = "false"
        vary = response.get("Vary")
        if not vary:
            response["Vary"] = "Origin"
        elif "Origin" not in [part.strip() for part in vary.split(",")]:
            response["Vary"] = f"{vary}, Origin"
        return response
