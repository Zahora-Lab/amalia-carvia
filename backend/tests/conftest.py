from collections.abc import Callable
from collections.abc import Iterator
from datetime import UTC
from datetime import datetime
from datetime import timedelta
from typing import Any
from unittest.mock import MagicMock

import jwt
import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.db.supabase import get_anon_db
from app.db.supabase import get_service_db
from app.db.supabase import get_user_db
from app.main import create_app

JWT_SECRET = "test-secret-with-at-least-32-characters-long"
SUPABASE_URL = "http://127.0.0.1:54321"

TokenFactory = Callable[..., str]


@pytest.fixture
def settings() -> Settings:
    values: dict[str, Any] = {
        "_env_file": None,  # no leer .env en tests
        "environment": "test",
        "cors_origins": ["http://localhost:4321"],
        "rate_limit_default": "1000/minute",
        "supabase_url": SUPABASE_URL,
        "supabase_anon_key": "anon-key",
        "supabase_service_role_key": "service-key",
        "supabase_jwt_secret": JWT_SECRET,
    }
    return Settings(**values)


@pytest.fixture
def make_token(settings: Settings) -> TokenFactory:
    def factory(
        sub: str = "11111111-1111-1111-1111-111111111111",
        *,
        role: str | None = "user",
        expires_in: int = 3600,
        audience: str = "authenticated",
        issuer: str | None = None,
        secret: str = JWT_SECRET,
    ) -> str:
        now = datetime.now(UTC)
        claims = {
            "sub": sub,
            "email": "ana@example.com",
            "aud": audience,
            "iss": issuer or settings.jwt_issuer,
            "iat": now,
            "exp": now + timedelta(seconds=expires_in),
            "role": "authenticated",
            "app_metadata": {"role": role} if role is not None else {},
        }
        return jwt.encode(claims, secret, algorithm="HS256")

    return factory


@pytest.fixture
def service_db() -> MagicMock:
    return MagicMock(name="service_db")


@pytest.fixture
def client(
    settings: Settings,
    service_db: MagicMock,
) -> Iterator[TestClient]:
    app = create_app(settings)
    app.dependency_overrides[get_service_db] = lambda: service_db
    app.dependency_overrides[get_user_db] = lambda: MagicMock(name="user_db")
    app.dependency_overrides[get_anon_db] = lambda: MagicMock(name="anon_db")
    with TestClient(app) as test_client:
        yield test_client


def auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}
