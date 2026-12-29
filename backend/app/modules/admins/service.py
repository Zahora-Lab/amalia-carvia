"""Quién puede entrar al CMS. Solo la usa una superadmin (lo comprueba el router)."""

import structlog

from app.core.errors import ForbiddenError
from app.core.errors import NotFoundError
from app.core.security import Role
from app.modules.admins.repository import AccountsRepository
from app.modules.admins.schemas import Admin

logger = structlog.get_logger(__name__)


class AdminsService:
    def __init__(self, repository: AccountsRepository) -> None:
        self._repository = repository

    def list_all(self) -> list[Admin]:
        admins = [a for a in self._repository.list_all() if a.role is not Role.USER]
        return sorted(admins, key=lambda a: (a.role is not Role.SUPERADMIN, a.email))

    def add(self, email: str) -> Admin:
        """Idempotente: si el correo ya tiene acceso, lo devuelve tal cual."""
        found = next((a for a in self._repository.list_all() if a.email == email), None)
        if found is None:
            admin = self._repository.create(email, Role.ADMIN)
        elif found.role is Role.USER:
            admin = self._repository.set_role(found.id, Role.ADMIN)
        else:
            return found
        logger.info("cms_admin_added", admin_id=admin.id)
        return admin

    def remove(self, user_id: str) -> None:
        account = self._repository.get(user_id)
        if account is None or account.role is Role.USER:
            raise NotFoundError("Admin no encontrada")
        if account.role is Role.SUPERADMIN:
            raise ForbiddenError("El acceso de una superadmin no se quita desde el CMS")
        self._repository.set_role(user_id, Role.USER)
        logger.info("cms_admin_removed", admin_id=user_id)
