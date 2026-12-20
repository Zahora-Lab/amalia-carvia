from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.modules.health.router import get_readiness_checker


class _Checker:
    def __init__(self, failures: list[str]) -> None:
        self.failures = failures

    def failing(self) -> list[str]:
        return self.failures


def test_health_is_public(client: TestClient) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_ready_reports_unavailable_dependencies(client: TestClient) -> None:
    app: FastAPI = client.app  # type: ignore[assignment]
    app.dependency_overrides[get_readiness_checker] = lambda: _Checker(["base-de-datos"])
    response = client.get("/health/ready")
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "service_unavailable"


def test_ready_ok(client: TestClient) -> None:
    app: FastAPI = client.app  # type: ignore[assignment]
    app.dependency_overrides[get_readiness_checker] = lambda: _Checker([])
    assert client.get("/health/ready").json() == {"status": "ready"}
