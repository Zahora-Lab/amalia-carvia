"""Cliente HTTP común para integraciones externas: timeout, reintentos con backoff y logs.

Todas las integraciones (email, pagos, Moodle, WhatsApp…) deben usar `request_with_retry`
para no reinventar la gestión de errores de red.
"""

import time
from typing import Any

import httpx
import structlog

logger = structlog.get_logger(__name__)

RETRY_STATUS = frozenset({429, 502, 503, 504})
DEFAULT_TIMEOUT = httpx.Timeout(10.0, connect=5.0)


class IntegrationError(Exception):
    """Fallo de un proveedor externo tras agotar los reintentos."""

    def __init__(self, provider: str, message: str, *, status_code: int | None = None) -> None:
        super().__init__(f"[{provider}] {message}")
        self.provider = provider
        self.status_code = status_code


def build_client(**kwargs: Any) -> httpx.Client:
    return httpx.Client(timeout=DEFAULT_TIMEOUT, **kwargs)


def request_with_retry(
    client: httpx.Client,
    method: str,
    url: str,
    *,
    provider: str,
    attempts: int = 3,
    backoff_seconds: float = 0.5,
    **kwargs: Any,
) -> httpx.Response:
    """Reintenta errores de red y 429/502/503/504. Solo para operaciones idempotentes
    o con clave de idempotencia (`Idempotency-Key`), para no duplicar efectos."""
    last_error: str = "sin respuesta"
    for attempt in range(1, attempts + 1):
        try:
            response = client.request(method, url, **kwargs)
        except httpx.TransportError as exc:
            last_error = type(exc).__name__
        else:
            if response.status_code not in RETRY_STATUS:
                if response.is_error:
                    raise IntegrationError(
                        provider, f"HTTP {response.status_code}", status_code=response.status_code
                    )
                return response
            last_error = f"HTTP {response.status_code}"

        logger.warning("integration_retry", provider=provider, attempt=attempt, error=last_error)
        if attempt < attempts:
            time.sleep(backoff_seconds * 2 ** (attempt - 1))

    raise IntegrationError(provider, f"agotados {attempts} intentos ({last_error})")
