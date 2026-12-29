"""Esquemas del CMS. El contenido de cada bloque se valida en `catalog.py`."""

from datetime import datetime
from enum import StrEnum
from typing import Any

from pydantic import BaseModel
from pydantic import ConfigDict
from pydantic import Field


class BlockSave(BaseModel):
    model_config = ConfigDict(extra="forbid")

    content: dict[str, Any]
    hidden: bool = False
    # Versión que se estaba editando (0 si el bloque aún no se había guardado nunca).
    version: int = Field(ge=0)


class Block(BaseModel):
    id: str
    content: dict[str, Any]
    hidden: bool
    version: int
    updated_at: datetime


class Publication(StrEnum):
    STARTED = "started"
    # Sin deploy hook (local): se guarda, pero nadie regenera la web.
    DISABLED = "disabled"
    FAILED = "failed"
    # El cambio no se ve en la web (algo oculto o interno): no hace falta regenerarla.
    UNNEEDED = "unneeded"


class SaveResult(BaseModel):
    block: Block
    publication: Publication


class PublishResult(BaseModel):
    publication: Publication


class PublishedBlock(BaseModel):
    id: str
    hidden: bool
    content: dict[str, Any] | None
