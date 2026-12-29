"""Endpoints para habilitar o retirar correos del CMS (solo superadmin)."""

from typing import Annotated
from uuid import UUID

from fastapi import APIRouter
from fastapi import Depends
from fastapi import Response
from fastapi import status

from app.core.rate_limit import rate_limit
from app.core.security import Role
from app.core.security import require_role
from app.db.supabase import ServiceDbDep
from app.modules.admins.repository import AccountsRepository
from app.modules.admins.repository import SupabaseAccountsRepository
from app.modules.admins.schemas import Admin
from app.modules.admins.schemas import AdminCreate
from app.modules.admins.service import AdminsService

router = APIRouter(
    prefix="/admins",
    tags=["admins"],
    dependencies=[Depends(require_role(Role.SUPERADMIN)), Depends(rate_limit("30/minute"))],
)


def get_accounts_repository(db: ServiceDbDep) -> AccountsRepository:
    return SupabaseAccountsRepository(db)


def get_admins_service(
    repository: Annotated[AccountsRepository, Depends(get_accounts_repository)],
) -> AdminsService:
    return AdminsService(repository)


ServiceDep = Annotated[AdminsService, Depends(get_admins_service)]


@router.get("", response_model=list[Admin])
def list_admins(service: ServiceDep) -> list[Admin]:
    return service.list_all()


@router.post("", response_model=Admin, status_code=status.HTTP_201_CREATED)
def add_admin(data: AdminCreate, service: ServiceDep) -> Admin:
    return service.add(data.email)


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_admin(user_id: UUID, service: ServiceDep) -> Response:
    service.remove(str(user_id))
    return Response(status_code=status.HTTP_204_NO_CONTENT)
