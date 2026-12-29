import pytest
from fastapi.testclient import TestClient

from app.core.security import Role
from app.modules.admins.router import get_accounts_repository
from app.modules.admins.schemas import Admin
from tests.conftest import TokenFactory
from tests.conftest import auth
from tests.fakes import InMemoryAccountsRepository

SUPER = "aaaaaaaa-0000-0000-0000-000000000001"
ADMIN = "aaaaaaaa-0000-0000-0000-000000000002"
FORMER = "aaaaaaaa-0000-0000-0000-000000000003"


def _account(user_id: str, email: str, role: Role) -> Admin:
    return Admin(id=user_id, email=email, role=role, last_sign_in_at=None)


@pytest.fixture
def accounts(client: TestClient, make_token: TokenFactory) -> InMemoryAccountsRepository:
    repository = InMemoryAccountsRepository(
        [
            _account(ADMIN, "ana@example.com", Role.ADMIN),
            _account(FORMER, "bea@example.com", Role.USER),
            _account(SUPER, "super@example.com", Role.SUPERADMIN),
        ]
    )
    client.app.dependency_overrides[get_accounts_repository] = lambda: repository  # type: ignore[attr-defined]
    client.headers.update(auth(make_token(role="superadmin")))
    return repository


def test_only_superadmin(
    client: TestClient, accounts: InMemoryAccountsRepository, make_token: TokenFactory
) -> None:
    headers = auth(make_token(role="admin"))
    assert client.get("/admins", headers=headers).status_code == 403
    body = {"email": "x@example.com"}
    assert client.post("/admins", json=body, headers=headers).status_code == 403
    assert client.delete(f"/admins/{ADMIN}", headers=headers).status_code == 403


def test_list_excludes_accounts_without_access(
    client: TestClient, accounts: InMemoryAccountsRepository
) -> None:
    emails = [a["email"] for a in client.get("/admins").json()]
    assert emails == ["super@example.com", "ana@example.com"]


def test_add_creates_or_restores_access(
    client: TestClient, accounts: InMemoryAccountsRepository
) -> None:
    created = client.post("/admins", json={"email": " Nueva@Example.com "})
    assert created.status_code == 201
    assert (created.json()["email"], created.json()["role"]) == ("nueva@example.com", "admin")

    assert client.post("/admins", json={"email": "bea@example.com"}).json()["id"] == FORMER
    assert accounts.accounts[FORMER].role is Role.ADMIN


def test_adding_a_superadmin_does_not_downgrade_her(
    client: TestClient, accounts: InMemoryAccountsRepository
) -> None:
    client.post("/admins", json={"email": "super@example.com"})
    assert accounts.accounts[SUPER].role is Role.SUPERADMIN


def test_remove(client: TestClient, accounts: InMemoryAccountsRepository) -> None:
    assert client.delete(f"/admins/{ADMIN}").status_code == 204
    assert accounts.accounts[ADMIN].role is Role.USER
    assert client.delete(f"/admins/{ADMIN}").status_code == 404
    assert client.delete(f"/admins/{SUPER}").status_code == 403


def test_email_is_validated(client: TestClient, accounts: InMemoryAccountsRepository) -> None:
    assert client.post("/admins", json={"email": "no-es-un-correo"}).status_code == 422
    body = {"email": "x@example.com", "role": "superadmin"}
    assert client.post("/admins", json=body).status_code == 422
