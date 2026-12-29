"""Reglas de noticias, agenda y documentación."""

from typing import Any

import structlog

from app.core.errors import ConflictError
from app.core.errors import NotFoundError
from app.core.security import CurrentUser
from app.integrations.site_deploy import SiteDeployer
from app.modules.cms.publishing import InvalidContentError
from app.modules.cms.publishing import publish_site
from app.modules.cms.publishing import validated
from app.modules.cms.schemas import Publication
from app.modules.collections.catalog import INTERNAL
from app.modules.collections.catalog import CollectionName
from app.modules.collections.catalog import bucket_for
from app.modules.collections.catalog import validate_item
from app.modules.collections.repository import CollectionsRepository
from app.modules.collections.schemas import DeleteResult
from app.modules.collections.schemas import Item
from app.modules.collections.schemas import ItemCreate
from app.modules.collections.schemas import ItemResult
from app.modules.collections.schemas import ItemUpdate

logger = structlog.get_logger(__name__)


class CollectionsService:
    def __init__(
        self, repository: CollectionsRepository, deployer: SiteDeployer, user: CurrentUser
    ) -> None:
        self._repository = repository
        self._deployer = deployer
        self._user = user

    def list_all(self, name: CollectionName) -> list[Item]:
        return self._repository.list_all(name)

    def create(self, name: CollectionName, data: ItemCreate) -> ItemResult:
        content = self._validate(name, data.content)
        item = self._repository.create(
            name, content=content, hidden=data.hidden, user_id=self._user.id
        )
        logger.info("collection_item_created", collection=name, item=item.id)
        return ItemResult(item=item, publication=self._publish(item), file_left=False)

    def update(self, name: CollectionName, item_id: str, data: ItemUpdate) -> ItemResult:
        content = self._validate(name, data.content)
        previous = self._current(name, item_id, data.version)
        item = self._repository.update(
            name,
            item_id,
            content=content,
            hidden=data.hidden,
            version=data.version,
            user_id=self._user.id,
        )
        if item is None:
            raise _stale()
        logger.info("collection_item_saved", collection=name, item=item_id, version=item.version)
        return ItemResult(
            item=item,
            publication=self._publish(previous, item),
            file_left=self._drop_file(previous, item),
        )

    def delete(self, name: CollectionName, item_id: str, version: int) -> DeleteResult:
        previous = self._current(name, item_id, version)
        if not self._repository.delete(name, item_id, version):
            raise _stale()
        logger.info("collection_item_deleted", collection=name, item=item_id)
        return DeleteResult(
            publication=self._publish(previous), file_left=self._drop_file(previous)
        )

    def _validate(self, name: CollectionName, raw: dict[str, Any]) -> dict[str, Any]:
        content = validated(lambda: validate_item(name, raw))
        file = content.get("file")
        if file and file["bucket"] != bucket_for(content):
            # Un documento que pasa a interno (o deja de serlo) tiene que volver a subirse.
            detail = {
                "loc": ["body", "content", "file"],
                "msg": "El archivo no está en el lugar que corresponde a este tipo de documento",
                "type": "wrong_bucket",
            }
            raise InvalidContentError(details=[detail])
        return content

    def _current(self, name: CollectionName, item_id: str, version: int) -> Item:
        item = self._repository.get(name, item_id)
        if item is None:
            raise NotFoundError("Ya no existe o no tienes acceso")
        if item.version != version:
            raise _stale()
        return item

    def _publish(self, *items: Item) -> Publication:
        """Solo se regenera la web si el cambio se ve en ella (antes o después de guardar)."""
        if all(item.hidden or item.content.get("type") == INTERNAL for item in items):
            return Publication.UNNEEDED
        return publish_site(self._deployer)

    def _drop_file(self, previous: Item, current: Item | None = None) -> bool:
        """Borra el archivo que ya no se usa. Devuelve `True` si no se ha podido."""
        old = previous.content.get("file")
        new = current.content.get("file") if current else None
        if not old or (new and new["path"] == old["path"]):
            return False
        if self._repository.delete_file(old["bucket"], old["path"]):
            return False
        logger.warning("collection_file_not_deleted", item=previous.id)
        return True


def _stale() -> ConflictError:
    return ConflictError("Otra persona ha cambiado este elemento", code="stale_version")
