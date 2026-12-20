import httpx
import pytest

from app.integrations.http import IntegrationError
from app.integrations.http import request_with_retry


def _client(handler: httpx.MockTransport) -> httpx.Client:
    return httpx.Client(transport=handler)


def test_retries_transient_errors_then_succeeds() -> None:
    calls: list[int] = []

    def handler(request: httpx.Request) -> httpx.Response:
        calls.append(1)
        return httpx.Response(503 if len(calls) < 3 else 200, json={"ok": True})

    response = request_with_retry(
        _client(httpx.MockTransport(handler)),
        "GET",
        "https://api.test/x",
        provider="test",
        backoff_seconds=0,
    )
    assert response.status_code == 200
    assert len(calls) == 3


def test_client_errors_are_not_retried() -> None:
    calls: list[int] = []

    def handler(request: httpx.Request) -> httpx.Response:
        calls.append(1)
        return httpx.Response(400)

    with pytest.raises(IntegrationError) as error:
        request_with_retry(
            _client(httpx.MockTransport(handler)), "GET", "https://api.test/x", provider="test"
        )
    assert error.value.status_code == 400
    assert len(calls) == 1
