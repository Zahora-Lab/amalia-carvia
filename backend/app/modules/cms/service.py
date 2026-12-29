"""Reglas del CMS: validar, guardar sin pisar cambios ajenos y regenerar la web."""

import structlog
from pydantic import ValidationError

from app.core.errors import AppError
from app.core.errors import ConflictError
from app.core.errors import NotFoundError
from app.core.security import CurrentUser
from app.integrations.http import IntegrationError
from app.integrations.site_deploy import SiteDeployer
from app.modules.cms.catalog import BLOCKS
from app.modules.cms.catalog import validate_content
from app.modules.cms.repository import CmsRepository
from app.modules.cms.schemas import Block
from app.modules.cms.schemas import BlockSave
from app.modules.cms.schemas import Publication
from app.modules.cms.schemas import SaveResult

logger = structlog.get_logger(__name__)


class InvalidContentError(AppError):
    status_code = 422
    code = "validation_error"
    message = "Datos no válidos"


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
        try:
            content = validate_content(block_id, data.content)
        except ValidationError as exc:
            # Sin el valor recibido, igual que el resto de errores de validación de la API.
            details = [
                {"loc": ["body", "content", *e["loc"]], "msg": e["msg"], "type": e["type"]}
                for e in exc.errors()
            ]
            raise InvalidContentError(details=details) from exc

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
        """Un fallo del hosting no deshace el guardado: se informa y se puede reintentar."""
        if not self._deployer.enabled:
            return Publication.DISABLED
        try:
            self._deployer.deploy()
        except IntegrationError as exc:
            logger.warning("site_deploy_failed", status_code=exc.status_code)
            return Publication.FAILED
        return Publication.STARTED
