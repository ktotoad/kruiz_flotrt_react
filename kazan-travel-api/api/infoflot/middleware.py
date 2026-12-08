"""CORS for the public Infoflot catalog used by the embeddable cruises widget.

Only /api/infoflot/ GET, HEAD and OPTIONS. The Infoflot token stays on the server.
"""

import re

from django.http import HttpResponse

_ORIGIN = re.compile(r"^https?://[A-Za-z0-9.\-]+(?::\d+)?$")
_SAFE_METHODS = frozenset({"GET", "HEAD", "OPTIONS"})


class InfoflotCorsMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if not request.path.startswith("/api/infoflot/"):
            return self.get_response(request)

        if request.method == "OPTIONS":
            response = HttpResponse(status=200)
        else:
            response = self.get_response(request)

        if request.method not in _SAFE_METHODS:
            return response

        origin = request.META.get("HTTP_ORIGIN", "")
        if not _ORIGIN.match(origin):
            return response

        response["Access-Control-Allow-Origin"] = origin
        response["Access-Control-Allow-Methods"] = "GET, OPTIONS"
        response["Access-Control-Allow-Headers"] = "Content-Type, Accept"
        response["Access-Control-Max-Age"] = "86400"
        response["Access-Control-Allow-Credentials"] = "false"
        vary = response.get("Vary")
        if not vary:
            response["Vary"] = "Origin"
        elif "Origin" not in [part.strip() for part in vary.split(",")]:
            response["Vary"] = f"{vary}, Origin"
        return response
