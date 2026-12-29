import importlib

import pytest
from fastapi.testclient import TestClient

from app.core.config import get_settings


def test_vercel_entrypoint_serves_the_api(monkeypatch: pytest.MonkeyPatch) -> None:
    for key, value in {
        "ENVIRONMENT": "production",
        "CORS_ORIGINS": "https://web.example.com",
        "SUPABASE_URL": "https://abc.supabase.co",
        "SUPABASE_ANON_KEY": "anon",
        "SUPABASE_SERVICE_ROLE_KEY": "service",
    }.items():
        monkeypatch.setenv(key, value)
    get_settings.cache_clear()
    try:
        app = importlib.import_module("app.asgi").app
    finally:
        get_settings.cache_clear()
    client = TestClient(app)
    assert client.get("/health").json() == {"status": "ok"}
    assert client.get("/docs").status_code == 404
