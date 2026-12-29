"""Reglas del CMS: validar, guardar sin pisar cambios ajenos y regenerar la web."""

import structlog

from app.core.errors import ConflictError
from app.core.errors import NotFoundError
from app.core.security import CurrentUser
from app.integrations.site_deploy import SiteDeployer
from app.modules.cms.catalog import BLOCKS
from app.modules.cms.catalog import validate_content
from app.modules.cms.publishing import publish_site
from app.modules.cms.publishing import validated
from app.modules.cms.repository import CmsRepository
from app.modules.cms.schemas import Block
from app.modules.cms.schemas import BlockSave
from app.modules.cms.schemas import Publication
from app.modules.cms.schemas import SaveResult

logger = structlog.get_logger(__name__)


class CmsService:
    def __init__(
        self, repository: CmsRepository, deployer: SiteDeployer, user: CurrentUser
    ) -> None:
        self._repository = repository
        self._deployer = deployer
        self._user = user

    def list_all(self) -> list[Block]:
        return self._repository.list_all()

    def save(self, block_id: str, data: BlockSave) -> SaveResult:
        if block_id not in BLOCKS:
            raise NotFoundError("Bloque no encontrado")
        content = validated(lambda: validate_content(block_id, data.content))

        block = self._repository.save(
            block_id,
            content=content,
            hidden=data.hidden,
            version=data.version,
            user_id=self._user.id,
        )
        if block is None:
            raise ConflictError("Otra persona ha cambiado este bloque", code="stale_version")
        logger.info("cms_block_saved", block=block_id, version=block.version)
        return SaveResult(block=block, publication=self.publish())

    def publish(self) -> Publication:
        return publish_site(self._deployer)
