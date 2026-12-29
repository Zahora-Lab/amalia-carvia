"""Esquemas de las colecciones. El contenido se valida en `catalog.py`."""

from datetime import datetime
from typing import Any

from pydantic import BaseModel
from pydantic import ConfigDict
from pydantic import Field

from app.modules.cms.schemas import Publication


class ItemCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    content: dict[str, Any]
    hidden: bool = False


class ItemUpdate(ItemCreate):
    # Versión que se estaba editando.
    version: int = Field(ge=1)


class Item(BaseModel):
    id: str
    content: dict[str, Any]
    hidden: bool
    version: int
    updated_at: datetime


class PublishedItem(BaseModel):
    id: str
    content: dict[str, Any]


class PublishedCollections(BaseModel):
    news: list[PublishedItem]
    agenda: list[PublishedItem]
    documents: list[PublishedItem]


class DeleteResult(BaseModel):
    publication: Publication
    # El archivo anterior no se ha podido borrar y sigue accesible con su dirección.
    file_left: bool


class ItemResult(DeleteResult):
    item: Item
