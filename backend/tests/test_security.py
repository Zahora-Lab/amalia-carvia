import jwt
import pytest
from fastapi.testclient import TestClient

from tests.conftest import TokenFactory
from tests.conftest import auth

# Cualquier ruta de admin sirve: sin token válido no se llega a consultar nada.
PATH = "/cms/blocks"


def test_missing_token_is_rejected(client: TestClient) -> None:
    response = client.get(PATH)
    assert response.status_code == 401
    assert response.headers["WWW-Authenticate"] == "Bearer"
    assert response.json()["error"]["code"] == "unauthorized"


@pytest.mark.parametrize("role", ["user", "hacker", None])
def test_only_admins_pass(client: TestClient, make_token: TokenFactory, role: str | None) -> None:
    assert client.get(PATH, headers=auth(make_token(role=role))).status_code == 403


@pytest.mark.parametrize(
    "overrides",
    [
        {"secret": "otra-clave-distinta-de-al-menos-32-caracteres"},
        {"expires_in": -120},
        {"audience": "otra-audiencia"},
        {"issuer": "https://evil.example.com/auth/v1"},
    ],
    ids=["firma", "caducado", "audiencia", "emisor"],
)
def test_invalid_tokens_are_rejected(
    client: TestClient, make_token: TokenFactory, overrides: dict[str, object]
) -> None:
    response = client.get(PATH, headers=auth(make_token(role="admin", **overrides)))
    assert response.status_code == 401


def test_unsigned_token_is_rejected(client: TestClient) -> None:
    # Token sin firmar a propósito: el test comprueba que la API lo rechaza.
    claims = {"sub": "x", "aud": "authenticated"}
    token = jwt.encode(claims, key=None, algorithm="none")  # nosemgrep
    assert client.get(PATH, headers=auth(token)).status_code == 401


def test_garbage_token_is_rejected(client: TestClient) -> None:
    assert client.get(PATH, headers=auth("no-es-un-jwt")).status_code == 401
