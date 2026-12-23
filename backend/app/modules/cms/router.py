"""Endpoints del CMS: edición (admins) y contenido publicado (público, lo lee el build)."""

from typing import Annotated

from fastapi import APIRouter
from fastapi import Depends
from fastapi import Path

from app.core.rate_limit import rate_limit
from app.core.security import CurrentUser
from app.core.security import Role
from app.core.security import require_role
from app.db.supabase import AnonDbDep
from app.db.supabase import UserDbDep
from app.integrations.site_deploy import SiteDeployerDep
from app.modules.cms.repository import CmsRepository
from app.modules.cms.repository import PublishedRepository
from app.modules.cms.repository import SupabaseCmsRepository
from app.modules.cms.repository import SupabasePublishedRepository
from app.modules.cms.schemas import Block
from app.modules.cms.schemas import BlockSave
from app.modules.cms.schemas import PublishedBlock
from app.modules.cms.schemas import PublishResult
from app.modules.cms.schemas import SaveResult
from app.modules.cms.service import CmsService

router = APIRouter(prefix="/cms", tags=["cms"])

AdminDep = Annotated[CurrentUser, Depends(require_role(Role.ADMIN))]
BlockId = Annotated[str, Path(max_length=60)]


def get_cms_repository(db: UserDbDep) -> CmsRepository:
    return SupabaseCmsRepository(db)


def get_published_repository(db: AnonDbDep) -> PublishedRepository:
    return SupabasePublishedRepository(db)


def get_cms_service(
    user: AdminDep,
    repository: Annotated[CmsRepository, Depends(get_cms_repository)],
    deployer: SiteDeployerDep,
) -> CmsService:
    return CmsService(repository, deployer, user)


ServiceDep = Annotated[CmsService, Depends(get_cms_service)]


@router.get(
    "/published",
    response_model=list[PublishedBlock],
    dependencies=[Depends(rate_limit("60/minute"))],
)
def list_published(
    repository: Annotated[PublishedRepository, Depends(get_published_repository)],
) -> list[PublishedBlock]:
    return repository.list_published()


@router.get("/blocks", response_model=list[Block])
def list_blocks(service: ServiceDep) -> list[Block]:
    return service.list_all()


@router.put(
    "/blocks/{block_id}",
    response_model=SaveResult,
    dependencies=[Depends(rate_limit("30/minute"))],
)
def save_block(block_id: BlockId, data: BlockSave, service: ServiceDep) -> SaveResult:
    return service.save(block_id, data)


@router.post(
    "/publish", response_model=PublishResult, dependencies=[Depends(rate_limit("5/minute"))]
)
def publish(service: ServiceDep) -> PublishResult:
    return PublishResult(publication=service.publish())
