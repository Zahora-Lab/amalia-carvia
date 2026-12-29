"""Cuentas con acceso al CMS. La lista de admins son las propias cuentas de Supabase Auth con
rol `admin` o `superadmin` en `app_metadata`: no hay otra tabla que mantener sincronizada."""

from typing import Any
from typing import Protocol

from supabase import AuthApiError
from supabase import Client

from app.core.security import Role
from app.modules.admins.schemas import Admin

PAGE_SIZE = 200


class AccountsRepository(Protocol):
    def list_all(self) -> list[Admin]: ...
    def get(self, user_id: str) -> Admin | None: ...
    def create(self, email: str, role: Role) -> Admin: ...
    def set_role(self, user_id: str, role: Role) -> Admin: ...


def _account(user: Any) -> Admin:
    metadata = user.app_metadata or {}
    role = metadata.get("role")
    return Admin(
        id=user.id,
        email=user.email or "",
        role=Role(role) if role in list(Role) else Role.USER,
        last_sign_in_at=user.last_sign_in_at,
    )


class SupabaseAccountsRepository:
    """Usa la API de administración de Supabase Auth (cliente de servicio)."""

    def __init__(self, client: Client) -> None:
        self._auth = client.auth.admin

    def list_all(self) -> list[Admin]:
        accounts: list[Admin] = []
        page = 1
        while True:
            users = self._auth.list_users(page=page, per_page=PAGE_SIZE)
            accounts.extend(_account(user) for user in users)
            if len(users) < PAGE_SIZE:
                return accounts
            page += 1

    def get(self, user_id: str) -> Admin | None:
        try:
            return _account(self._auth.get_user_by_id(user_id).user)
        except AuthApiError as exc:
            if exc.status == 404:
                return None
            raise

    def create(self, email: str, role: Role) -> Admin:
        response = self._auth.create_user(
            {"email": email, "email_confirm": True, "app_metadata": {"role": role.value}}
        )
        return _account(response.user)

    def set_role(self, user_id: str, role: Role) -> Admin:
        # Supabase mezcla `app_metadata` con lo que ya hubiera: solo cambia el rol.
        response = self._auth.update_user_by_id(user_id, {"app_metadata": {"role": role.value}})
        return _account(response.user)
