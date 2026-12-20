"""Middleware ASGI de contexto de petición.

Para cada petición HTTP:
- asigna un `request_id` (o reutiliza un `X-Request-ID` válido) y lo devuelve en la respuesta;
- aplica el rate limit global por IP;
- añade cabeceras de seguridad y `Cache-Control: no-store`;
- convierte cualquier excepción no prevista en un 500 genérico (sin filtrar detalles);
- registra una línea de log por petición.
"""

import re
import time
import uuid

import structlog
from starlette.datastructures import Headers
from starlette.datastructures import MutableHeaders
from starlette.types import ASGIApp
from starlette.types import Message
from starlette.types import Receive
from starlette.types import Scope
from starlette.types import Send

from app.core.errors import error_response
from app.core.errors import unexpected_error_response
from app.core.observability import set_tag
from app.core.rate_limit import RateLimiter

logger = structlog.get_logger("app.request")

_REQUEST_ID_RE = re.compile(r"^[A-Za-z0-9._-]{8,64}$")
_DOCS_PREFIXES = ("/docs", "/openapi.json")
_QUIET_PREFIXES = ("/health",)

SECURITY_HEADERS: dict[str, str] = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
    "Cross-Origin-Opener-Policy": "same-origin",
    # La API solo devuelve JSON: no necesita cargar nada.
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
}
HSTS_VALUE = "max-age=63072000; includeSubDomains"


class RequestContextMiddleware:
    def __init__(self, app: ASGIApp, *, rate_limiter: RateLimiter, enable_hsts: bool) -> None:
        self.app = app
        self.rate_limiter = rate_limiter
        self.enable_hsts = enable_hsts

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        path: str = scope["path"]
        incoming = Headers(scope=scope).get("x-request-id")
        request_id = incoming if incoming and _REQUEST_ID_RE.match(incoming) else uuid.uuid4().hex
        structlog.contextvars.clear_contextvars()
        structlog.contextvars.bind_contextvars(request_id=request_id)
        set_tag("request_id", request_id)

        is_docs = path.startswith(_DOCS_PREFIXES)
        status_code = 500
        response_started = False
        started_at = time.perf_counter()

        async def send_with_headers(message: Message) -> None:
            nonlocal status_code, response_started
            if message["type"] == "http.response.start":
                response_started = True
                status_code = message["status"]
                headers = MutableHeaders(scope=message)
                headers["X-Request-ID"] = request_id
                for name, value in SECURITY_HEADERS.items():
                    if is_docs and name == "Content-Security-Policy":
                        continue  # Swagger UI necesita scripts (solo existe en local)
                    headers.setdefault(name, value)
                headers.setdefault("Cache-Control", "no-store")
                if self.enable_hsts:
                    headers["Strict-Transport-Security"] = HSTS_VALUE
            await send(message)

        try:
            if not path.startswith(_QUIET_PREFIXES) and not self._allow(scope):
                limited = error_response(
                    429,
                    "rate_limited",
                    "Demasiadas peticiones. Inténtalo de nuevo en unos segundos.",
                    headers={"Retry-After": str(self._retry_after(scope))},
                )
                await limited(scope, receive, send_with_headers)
                return
            await self.app(scope, receive, send_with_headers)
        except Exception as exc:
            if response_started:
                raise
            response = unexpected_error_response(exc)
            await response(scope, receive, send_with_headers)
        finally:
            if not path.startswith(_QUIET_PREFIXES):
                logger.info(
                    "request",
                    method=scope["method"],
                    path=path,
                    status=status_code,
                    duration_ms=round((time.perf_counter() - started_at) * 1000, 1),
                )

    def _client(self, scope: Scope) -> str:
        client = scope.get("client")
        return str(client[0]) if client else "unknown"

    def _allow(self, scope: Scope) -> bool:
        limit = self.rate_limiter.default_limit
        return self.rate_limiter.hit(limit, "global", self._client(scope))

    def _retry_after(self, scope: Scope) -> int:
        limit = self.rate_limiter.default_limit
        return self.rate_limiter.retry_after(limit, "global", self._client(scope))
