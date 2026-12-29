"""Endpoints de noticias, agenda y documentación: edición (admins) y publicado (público)."""

from typing import Annotated
from uuid import UUID

from fastapi import APIRouter
from fastapi import Depends
from fastapi import Query

from app.core.rate_limit import rate_limit
from app.core.security import CurrentUser
from app.core.security import Role
from app.core.security import require_role
from app.db.supabase import AnonDbDep
from app.db.supabase import UserDbDep
from app.integrations.site_deploy import SiteDeployerDep
from app.modules.collections.catalog import CollectionName
from app.modules.collections.repository import CollectionsRepository
from app.modules.collections.repository import PublishedCollectionsRepository
from app.modules.collections.repository import SupabaseCollectionsRepository
from app.modules.collections.repository import SupabasePublishedCollectionsRepository
from app.modules.collections.schemas import DeleteResult
from app.modules.collections.schemas import Item
from app.modules.collections.schemas import ItemCreate
from app.modules.collections.schemas import ItemResult
from app.modules.collections.schemas import ItemUpdate
from app.modules.collections.schemas import PublishedCollections
from app.modules.collections.service import CollectionsService

router = APIRouter(prefix="/collections", tags=["collections"])

AdminDep = Annotated[CurrentUser, Depends(require_role(Role.ADMIN))]


def get_collections_repository(db: UserDbDep) -> CollectionsRepository:
    return SupabaseCollectionsRepository(db)


def get_published_collections_repository(db: AnonDbDep) -> PublishedCollectionsRepository:
    return SupabasePublishedCollectionsRepository(db)


def get_collections_service(
    user: AdminDep,
    repository: Annotated[CollectionsRepository, Depends(get_collections_repository)],
    deployer: SiteDeployerDep,
) -> CollectionsService:
    return CollectionsService(repository, deployer, user)


ServiceDep = Annotated[CollectionsService, Depends(get_collections_service)]


@router.get(
    "/published",
    response_model=PublishedCollections,
    dependencies=[Depends(rate_limit("60/minute"))],
)
def list_published(
    repository: Annotated[
        PublishedCollectionsRepository, Depends(get_published_collections_repository)
    ],
) -> PublishedCollections:
    return PublishedCollections(
        news=repository.list_published(CollectionName.NEWS),
        agenda=repository.list_published(CollectionName.AGENDA),
        documents=repository.list_published(CollectionName.DOCUMENTS),
    )


@router.get("/{name}", response_model=list[Item])
def list_items(name: CollectionName, service: ServiceDep) -> list[Item]:
    return service.list_all(name)


@router.post(
    "/{name}",
    response_model=ItemResult,
    status_code=201,
    dependencies=[Depends(rate_limit("30/minute"))],
)
def create_item(name: CollectionName, data: ItemCreate, service: ServiceDep) -> ItemResult:
    return service.create(name, data)


@router.put(
    "/{name}/{item_id}",
    response_model=ItemResult,
    dependencies=[Depends(rate_limit("30/minute"))],
)
def update_item(
    name: CollectionName, item_id: UUID, data: ItemUpdate, service: ServiceDep
) -> ItemResult:
    return service.update(name, str(item_id), data)


@router.delete(
    "/{name}/{item_id}",
    response_model=DeleteResult,
    dependencies=[Depends(rate_limit("30/minute"))],
)
def delete_item(
    name: CollectionName,
    item_id: UUID,
    version: Annotated[int, Query(ge=1)],
    service: ServiceDep,
) -> DeleteResult:
    return service.delete(name, str(item_id), version)
