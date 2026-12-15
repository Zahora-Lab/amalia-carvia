from fastapi import APIRouter
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app


def test_security_headers_and_request_id(client: TestClient) -> None:
    response = client.get("/health")
    assert response.headers["X-Content-Type-Options"] == "nosniff"
    assert response.headers["X-Frame-Options"] == "DENY"
    assert response.headers["Content-Security-Policy"].startswith("default-src 'none'")
    assert response.headers["Cache-Control"] == "no-store"
    assert len(response.headers["X-Request-ID"]) >= 8
    assert "Strict-Transport-Security" not in response.headers  # solo fuera de local


def test_valid_incoming_request_id_is_reused(client: TestClient) -> None:
    response = client.get("/health", headers={"X-Request-ID": "trace-12345678"})
    assert response.headers["X-Request-ID"] == "trace-12345678"


def test_malicious_request_id_is_replaced(client: TestClient) -> None:
    response = client.get("/health", headers={"X-Request-ID": "<script>alert(1)</script>"})
    assert response.headers["X-Request-ID"] != "<script>alert(1)</script>"


def test_cors_allows_only_configured_origins(client: TestClient) -> None:
    preflight = {"Access-Control-Request-Method": "GET"}
    allowed = client.options("/health", headers={"Origin": "http://localhost:4321", **preflight})
    assert allowed.headers["access-control-allow-origin"] == "http://localhost:4321"

    denied = client.options("/health", headers={"Origin": "https://evil.example.com", **preflight})
    assert "access-control-allow-origin" not in denied.headers


def test_unexpected_errors_do_not_leak_details(settings: Settings) -> None:
    app = create_app(settings)
    router = APIRouter()

    @router.get("/boom")
    def boom() -> None:
        raise RuntimeError("detalle interno secreto")

    app.include_router(router)
    with TestClient(app) as client:
        response = client.get("/boom", headers={"Origin": "http://localhost:4321"})

    assert response.status_code == 500
    error = response.json()["error"]
    assert error["code"] == "internal_error"
    assert "secreto" not in response.text
    assert error["request_id"] == response.headers["X-Request-ID"]
    assert response.headers["access-control-allow-origin"] == "http://localhost:4321"


def test_global_rate_limit(settings: Settings) -> None:
    app = create_app(settings.model_copy(update={"rate_limit_default": "2/minute"}))
    with TestClient(app) as client:
        statuses = [client.get("/no-existe").status_code for _ in range(3)]
        assert statuses == [404, 404, 429]
        assert client.get("/health").status_code == 200  # /health queda fuera del límite


def test_docs_disabled_when_deployed(settings: Settings) -> None:
    deployed = settings.model_copy(update={"environment": "production"})
    app = create_app(deployed)
    with TestClient(app) as client:
        assert client.get("/docs").status_code == 404
        assert client.get("/openapi.json").status_code == 404
        assert "Strict-Transport-Security" in client.get("/health").headers
