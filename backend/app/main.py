"""Punto de entrada de la API.

Arranque: `uvicorn app.main:create_app --factory` (lo hace `npm run dev:api` y el Dockerfile).
`create_app` acepta unos `Settings` propios para los tests.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import Settings
from app.core.config import get_settings
from app.core.errors import register_exception_handlers
from app.core.logging import configure_logging
from app.core.middleware import RequestContextMiddleware
from app.core.observability import init_observability
from app.core.rate_limit import RateLimiter
from app.core.security import TokenVerifier
from app.modules import iter_routers


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or get_settings()
    configure_logging(settings)
    init_observability(settings)

    docs_enabled = not settings.is_deployed
    app = FastAPI(
        title="API",
        version=settings.app_version,
        docs_url="/docs" if docs_enabled else None,
        redoc_url=None,
        openapi_url="/openapi.json" if docs_enabled else None,
    )
    app.state.settings = settings
    app.state.rate_limiter = RateLimiter(
        settings.rate_limit_storage_uri, settings.rate_limit_default
    )

    app.state.token_verifier = TokenVerifier(settings)

    register_exception_handlers(app)

    # Orden (de fuera a dentro): CORS → contexto de petición → aplicación.
    # Así incluso un 500 inesperado lleva cabeceras CORS, de seguridad y X-Request-ID.
    app.add_middleware(
        RequestContextMiddleware,
        rate_limiter=app.state.rate_limiter,
        enable_hsts=settings.is_deployed,
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=False,  # la API usa Bearer tokens, no cookies
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=[
            "Authorization",
            "Content-Type",
            "X-Request-ID",
        ],
        expose_headers=["X-Request-ID", "Retry-After"],
        max_age=600,
    )

    for router in iter_routers():
        app.include_router(router)
    return app
