"""Rate limiting con la librería `limits`.

- Límite global por IP para toda la API (`RATE_LIMIT_DEFAULT`), aplicado en el middleware.
- Límites más estrictos por endpoint con la dependencia `rate_limit("5/minute")`.

`RATE_LIMIT_STORAGE_URI=memory://` sirve con una sola instancia; con varias, usa Redis
(`redis://host:6379`) para que el contador sea compartido.
"""

import time
from collections.abc import Callable

from fastapi import Request
from limits import RateLimitItem
from limits import parse
from limits import storage
from limits import strategies

from app.core.errors import AppError


class RateLimitedError(AppError):
    status_code = 429
    code = "rate_limited"
    message = "Demasiadas peticiones. Inténtalo de nuevo en unos segundos."


class RateLimiter:
    def __init__(self, storage_uri: str, default_limit: str) -> None:
        self._strategy = strategies.FixedWindowRateLimiter(storage.storage_from_string(storage_uri))
        self.default_limit = parse(default_limit)

    def hit(self, item: RateLimitItem, *identifiers: str) -> bool:
        return self._strategy.hit(item, *identifiers)

    def retry_after(self, item: RateLimitItem, *identifiers: str) -> int:
        reset_at, _ = self._strategy.get_window_stats(item, *identifiers)
        return max(1, int(reset_at - time.time()))


def client_ip(request: Request) -> str:
    # Detrás de un proxy, uvicorn debe arrancar con --proxy-headers para que esto sea la IP real.
    return request.client.host if request.client else "unknown"


def rate_limit(limit: str) -> Callable[[Request], None]:
    """Dependencia para endpoints sensibles: `dependencies=[Depends(rate_limit("5/minute"))]`."""
    item = parse(limit)

    def dependency(request: Request) -> None:
        limiter: RateLimiter = request.app.state.rate_limiter
        if not limiter.hit(item, "route", request.url.path, client_ip(request)):
            raise RateLimitedError

    return dependency
