"""Piezas comunes al guardar contenidos: validación sin eco de los datos y publicación de la web."""

from collections.abc import Callable
from typing import Any

import structlog
from pydantic import ValidationError

from app.core.errors import AppError
from app.integrations.http import IntegrationError
from app.integrations.site_deploy import SiteDeployer
from app.modules.cms.schemas import Publication

logger = structlog.get_logger(__name__)


class InvalidContentError(AppError):
    status_code = 422
    code = "validation_error"
    message = "Datos no válidos"


def validated(validate: Callable[[], dict[str, Any]]) -> dict[str, Any]:
    """Convierte el error de validación en un 422 con la ruta de cada campo del contenido."""
    try:
        return validate()
    except ValidationError as exc:
        # Sin el valor recibido, igual que el resto de errores de validación de la API.
        details = [
            {"loc": ["body", "content", *e["loc"]], "msg": e["msg"], "type": e["type"]}
            for e in exc.errors()
        ]
        raise InvalidContentError(details=details) from exc


def publish_site(deployer: SiteDeployer) -> Publication:
    """Un fallo del hosting no deshace el guardado: se informa y se puede reintentar."""
    if not deployer.enabled:
        return Publication.DISABLED
    try:
        deployer.deploy()
    except IntegrationError as exc:
        logger.warning("site_deploy_failed", status_code=exc.status_code)
        return Publication.FAILED
    return Publication.STARTED
