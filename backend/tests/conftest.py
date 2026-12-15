from collections.abc import Callable
from collections.abc import Iterator
from typing import Any
from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.db.supabase import get_service_db
from app.main import create_app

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
    }
    return Settings(**values)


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
    with TestClient(app) as test_client:
        yield test_client


def auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}
