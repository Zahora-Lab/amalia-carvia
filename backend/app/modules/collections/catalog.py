"""Catálogo de colecciones (noticias, agenda y documentación) y validación de sus elementos.

`collections.json` es la única definición: la usan esta validación, el panel y la web. Cada campo
es una columna de la tabla.
"""

import json
from enum import StrEnum
from pathlib import Path
from typing import Any
from typing import Self

from pydantic import TypeAdapter
from pydantic import create_model

from app.modules.cms.catalog import PRIVATE_BUCKET
from app.modules.cms.catalog import PUBLIC_BUCKET
from app.modules.cms.catalog import Content
from app.modules.cms.catalog import FieldSpec
from app.modules.cms.catalog import Spec
from app.modules.cms.catalog import field_definitions

INTERNAL = "interno"


class CollectionName(StrEnum):
    NEWS = "news"
    AGENDA = "agenda"
    DOCUMENTS = "documents"


class CollectionSpec(Spec):
    table: str
    # Columnas de orden; con «-» delante, descendente.
    order: list[str]
    fields: dict[str, FieldSpec]

    @classmethod
    def load(cls) -> dict[CollectionName, Self]:
        raw = json.loads(Path(__file__).with_name("collections.json").read_text(encoding="utf-8"))
        return TypeAdapter(dict[CollectionName, cls]).validate_python(raw)  # type: ignore[valid-type]


COLLECTIONS = CollectionSpec.load()

_MODELS = {
    name: create_model(name.value, __base__=Content, **field_definitions(spec.fields))
    for name, spec in COLLECTIONS.items()
}


def validate_item(name: CollectionName, content: dict[str, Any]) -> dict[str, Any]:
    """Contenido limpio y completo de un elemento. Lanza `pydantic.ValidationError`."""
    return _MODELS[name].model_validate(content).model_dump(mode="json")


def bucket_for(content: dict[str, Any]) -> str:
    """Dónde debe estar el archivo de un documento según su tipo."""
    return PRIVATE_BUCKET if content.get("type") == INTERNAL else PUBLIC_BUCKET


def to_row(name: CollectionName, content: dict[str, Any]) -> dict[str, Any]:
    """Fechas y horas vacías se guardan como nulas."""
    fields = COLLECTIONS[name].fields
    return {
        key: None if value == "" and fields[key].type in ("date", "time") else value
        for key, value in content.items()
    }


def from_row(name: CollectionName, row: dict[str, Any]) -> dict[str, Any]:
    content: dict[str, Any] = {}
    for key, spec in COLLECTIONS[name].fields.items():
        value = row[key]
        if spec.type in ("date", "time"):
            # Postgres devuelve las horas con segundos.
            value = (value or "")[: 5 if spec.type == "time" else 10]
        content[key] = value
    return content
