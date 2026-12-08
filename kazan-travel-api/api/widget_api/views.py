"""
Public widget API.

GET /api/widget/v1/config
GET /api/widget/v1/tours/search
GET /api/widget/v1/dictionaries/departures
GET /api/widget/v1/dictionaries/countries
"""

from __future__ import annotations

from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import status
import requests

from .cors import apply_cors_headers, origin_allowed
from .models import Partner
from .rate_limit import CONFIG_LIMIT, SEARCH_LIMIT, check_rate_limit, client_ip
from . import search_service
from .validation import (
    parse_config_params,
    parse_countries_params,
    parse_departures_params,
    parse_partner_key,
    parse_search_params,
)


def _json_error(message: str, http_status: int, *, code: str = "error") -> Response:
    return Response({"error": message, "code": code}, status=http_status)


def resolve_partner(request):
    """
    Return (partner | None, error_response | None).
    Partner is kept on origin-denied / disabled so CORS can be decided correctly.
    """
    parsed, err = parse_partner_key(request.query_params.get("key"))
    if err:
        http_status = (
            status.HTTP_400_BAD_REQUEST if "required" in err else status.HTTP_401_UNAUTHORIZED
        )
        return None, _json_error(err, http_status, code="invalid_key")

    key = parsed["key"]
    try:
        partner = Partner.objects.get(key=key)
    except Partner.DoesNotExist:
        return None, _json_error(
            "Unknown partner key", status.HTTP_401_UNAUTHORIZED, code="unknown_key"
        )

    if not partner.is_active:
        return partner, _json_error(
            "Partner key is disabled", status.HTTP_403_FORBIDDEN, code="disabled_key"
        )

    origin = request.META.get("HTTP_ORIGIN")
    if origin and not origin_allowed(origin, partner.allowed_origins):
        return partner, _json_error(
            "Origin is not allowed for this partner",
            status.HTTP_403_FORBIDDEN,
            code="origin_denied",
        )

    return partner, None


class WidgetBaseView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    rate_limit = CONFIG_LIMIT
    rate_bucket = "config"

    def finalize_response(self, request, response, *args, **kwargs):
        response = super().finalize_response(request, response, *args, **kwargs)
        origin = request.META.get("HTTP_ORIGIN")
        partner = getattr(request, "_widget_partner", None)
        code = None
        if isinstance(getattr(response, "data", None), dict):
            code = response.data.get("code")

        if partner is not None:
            allowed = (not origin) or origin_allowed(origin, partner.allowed_origins)
        else:
            # Unknown/invalid key: echo Origin so the widget can show the error.
            allowed = bool(origin) and response.status_code in (400, 401)

        # origin_denied must not grant CORS.
        if code == "origin_denied":
            allowed = False

        apply_cors_headers(response, origin, allowed=allowed)
        if "Cache-Control" not in response:
            response["Cache-Control"] = "private, max-age=30"
        return response

    def options(self, request, *args, **kwargs):
        partner, error = resolve_partner(request)
        request._widget_partner = partner
        if error is not None:
            return error
        return Response(status=status.HTTP_204_NO_CONTENT)

    def initial(self, request, *args, **kwargs):
        super().initial(request, *args, **kwargs)
        partner, error = resolve_partner(request)
        request._widget_partner = partner
        self._widget_error = error
        if error is not None:
            return
        ip = client_ip(request)
        if not check_rate_limit(
            partner.key, ip, bucket=self.rate_bucket, limit=self.rate_limit
        ):
            self._widget_error = _json_error(
                "Too many requests",
                status.HTTP_429_TOO_MANY_REQUESTS,
                code="rate_limited",
            )

    def guard(self):
        return self._widget_error


@method_decorator(csrf_exempt, name="dispatch")
class ConfigView(WidgetBaseView):
    rate_bucket = "config"
    rate_limit = CONFIG_LIMIT

    def get(self, request):
        blocked = self.guard()
        if blocked:
            return blocked
        parsed, err = parse_config_params(request.query_params)
        if err:
            return _json_error(err, status.HTTP_400_BAD_REQUEST, code="invalid_params")
        partner = request._widget_partner
        return Response(
            {
                "partner": {"name": partner.name, "key": partner.key},
                "theme": partner.theme or "light",
                "limit": int(partner.max_limit or 8),
                "siteUrl": search_service.site_base_url(),
                "defaults": {
                    "nightsFrom": 7,
                    "nightsTo": 14,
                    "adults": 2,
                    "currency": "RUB",
                },
            }
        )


@method_decorator(csrf_exempt, name="dispatch")
class SearchView(WidgetBaseView):
    rate_bucket = "search"
    rate_limit = SEARCH_LIMIT

    def get(self, request):
        blocked = self.guard()
        if blocked:
            return blocked
        parsed, err = parse_search_params(request.query_params)
        if err:
            return _json_error(err, status.HTTP_400_BAD_REQUEST, code="invalid_params")
        partner = request._widget_partner
        try:
            result = search_service.run_widget_search(parsed, partner.key)
        except (ValueError, requests.RequestException):
            return _json_error(
                "Search is temporarily unavailable",
                status.HTTP_502_BAD_GATEWAY,
                code="upstream",
            )
        return Response(result)


@method_decorator(csrf_exempt, name="dispatch")
class DeparturesView(WidgetBaseView):
    rate_bucket = "dict"
    rate_limit = CONFIG_LIMIT

    def get(self, request):
        blocked = self.guard()
        if blocked:
            return blocked
        parsed, err = parse_departures_params(request.query_params)
        if err:
            return _json_error(err, status.HTTP_400_BAD_REQUEST, code="invalid_params")
        try:
            items = search_service.fetch_departures()
        except Exception:
            return _json_error(
                "Dictionary is temporarily unavailable",
                status.HTTP_502_BAD_GATEWAY,
                code="upstream",
            )
        return Response({"items": items})


@method_decorator(csrf_exempt, name="dispatch")
class CountriesView(WidgetBaseView):
    rate_bucket = "dict"
    rate_limit = CONFIG_LIMIT

    def get(self, request):
        blocked = self.guard()
        if blocked:
            return blocked
        parsed, err = parse_countries_params(request.query_params)
        if err:
            return _json_error(err, status.HTTP_400_BAD_REQUEST, code="invalid_params")
        try:
            items = search_service.fetch_countries(parsed["departureId"])
        except Exception:
            return _json_error(
                "Dictionary is temporarily unavailable",
                status.HTTP_502_BAD_GATEWAY,
                code="upstream",
            )
        return Response({"items": items})
