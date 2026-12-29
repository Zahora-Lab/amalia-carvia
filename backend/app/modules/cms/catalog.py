"""Catálogo de bloques editables y validación de su contenido.

`blocks.json` es la única definición de qué bloques hay y qué campos tiene cada uno: la usan esta
validación, el panel (`/admin`) y la web al generarse. Añadir un campo es añadirlo ahí.
"""

import json
import re
from collections.abc import Callable
from datetime import date
from pathlib import Path
from typing import Annotated
from typing import Any
from typing import Literal
from urllib.parse import urlsplit

from pydantic import AfterValidator
from pydantic import BaseModel
from pydantic import ConfigDict
from pydantic import EmailStr
from pydantic import Field
from pydantic import TypeAdapter
from pydantic import create_model

Page = Literal["inicio", "nosotras", "contacto"]
ContentType = Literal["text", "media", "form"]
FieldType = Literal[
    "text",
    "textarea",
    "paragraphs",
    "media",
    "file",
    "sections",
    "toggle",
    "date",
    "time",
    "phone",
    "email",
    "url",
    "select",
]


class Spec(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)


class FieldSpec(Spec):
    type: FieldType
    required: bool = False
    max: int | None = None
    # Valores de un `select`.
    options: list[str] | None = None


class ItemsSpec(Spec):
    canAdd: bool  # noqa: N815 - nombre compartido con el frontend
    max: int
    fields: dict[str, FieldSpec]
    # Elementos fijos: se editan u ocultan, pero no se añaden ni se borran.
    ids: list[str] | None = None


class BlockSpec(Spec):
    page: Page
    type: ContentType
    fields: dict[str, FieldSpec]
    items: ItemsSpec | None = None


def _load() -> dict[str, BlockSpec]:
    raw = json.loads(Path(__file__).with_name("blocks.json").read_text(encoding="utf-8"))
    return TypeAdapter(dict[str, BlockSpec]).validate_python(raw)


BLOCKS = _load()


# --------------------------------------------------------------------- tipos de campo


def safe_url(value: str) -> str:
    """Solo https (http en local) o una ruta de la propia web: nunca `javascript:` ni `//otro`."""
    if re.search(r"[\s\\<>\"']", value):
        raise ValueError("La dirección no es válida")
    if value.startswith("/") and not value.startswith("//"):
        return value
    parts = urlsplit(value)
    local = parts.scheme == "http" and parts.hostname in ("localhost", "127.0.0.1")
    if (parts.scheme == "https" and parts.hostname) or local:
        return value
    raise ValueError("La dirección debe empezar por https://")


class Content(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


SafeUrl = Annotated[str, Field(min_length=1, max_length=2000), AfterValidator(safe_url)]
ShortText = Annotated[str, Field(max_length=300)]
LongText = Annotated[str, Field(max_length=5000)]


class MediaItem(Content):
    type: Literal["image", "video"]
    src: SafeUrl
    # Obligatorio: lo leen los lectores de pantalla.
    alt: Annotated[str, Field(min_length=1, max_length=300)]
    title: ShortText = ""
    subtitle: ShortText = ""


PUBLIC_BUCKET = "cms"
PRIVATE_BUCKET = "cms-private"


class Attachment(Content):
    bucket: Literal["cms", "cms-private"]
    # El nombre que genera el panel al subirlo.
    path: Annotated[str, Field(pattern=r"^[0-9a-f-]{36}\.[a-z]{3,4}$")]
    name: Annotated[str, Field(min_length=1, max_length=200)]
    size: Annotated[int, Field(ge=0, le=52_428_800)]


class Section(Content):
    heading: Annotated[str, Field(min_length=1, max_length=300)]
    body: LongText = ""


TIME = r"^([01]\d|2[0-3]):[0-5]\d$"


def _date(value: str) -> str:
    date.fromisoformat(value)  # ValueError si el día no existe
    return value


def _string(max_length: int) -> Callable[[FieldSpec], tuple[Any, Any]]:
    def build(spec: FieldSpec) -> tuple[Any, Any]:
        limit = spec.max or max_length
        if spec.required:
            return Annotated[str, Field(min_length=1, max_length=limit)], ...
        return Annotated[str, Field(max_length=limit)], ""

    return build


def _list(item: Any, max_items: int) -> Callable[[FieldSpec], tuple[Any, Any]]:
    def build(spec: FieldSpec) -> tuple[Any, Any]:
        limit = spec.max or max_items
        if spec.required:
            return Annotated[list[item], Field(min_length=1, max_length=limit)], ...
        return Annotated[list[item], Field(max_length=limit)], Field(default_factory=list)

    return build


def _either(annotation: Any) -> Callable[[FieldSpec], tuple[Any, Any]]:
    """El tipo dado, o cadena vacía si el campo no es obligatorio."""

    def build(spec: FieldSpec) -> tuple[Any, Any]:
        return (annotation, ...) if spec.required else (annotation | Literal[""], "")

    return build


def _select(spec: FieldSpec) -> tuple[Any, Any]:
    return Literal[tuple(spec.options or ())], ...


_BUILDERS: dict[FieldType, Callable[[FieldSpec], tuple[Any, Any]]] = {
    "text": _string(300),
    "textarea": _string(5000),
    "paragraphs": _list(Annotated[str, Field(min_length=1, max_length=5000)], 60),
    "media": _list(MediaItem, 12),
    "sections": _list(Section, 30),
    "file": lambda _: (Attachment | None, None),
    "toggle": lambda _: (bool, False),
    "date": _either(Annotated[str, Field(pattern=r"^\d{4}-\d{2}-\d{2}$"), AfterValidator(_date)]),
    "time": _either(Annotated[str, Field(pattern=TIME)]),
    "phone": _either(Annotated[str, Field(pattern=r"^\+?[0-9 ]{6,20}$")]),
    "email": _either(EmailStr),
    "url": _either(SafeUrl),
    "select": _select,
}


def field_definitions(fields: dict[str, FieldSpec]) -> dict[str, Any]:
    """Campos del catálogo en el formato de `pydantic.create_model`."""
    return {name: _BUILDERS[spec.type](spec) for name, spec in fields.items()}


def _build_model(name: str, spec: BlockSpec) -> type[BaseModel]:
    fields = field_definitions(spec.fields)
    if spec.items is not None:
        item_id: Any = Annotated[str, Field(pattern=r"^[a-z0-9-]{1,64}$")]
        item_fields: dict[str, Any] = {
            "id": (item_id, ...),
            "hidden": (bool, False),
            **field_definitions(spec.items.fields),
        }
        item = create_model(f"{name}.item", __base__=Content, **item_fields)
        ids = spec.items.ids

        def check_ids(items: list[Any]) -> list[Any]:
            found = [entry.id for entry in items]
            if len(set(found)) != len(found):
                raise ValueError("Hay elementos repetidos")
            if ids is not None and set(found) != set(ids):
                raise ValueError("Los elementos de este bloque son fijos")
            return items

        fields["items"] = (
            Annotated[
                list[item],
                Field(max_length=spec.items.max),
                AfterValidator(check_ids),
            ],
            ...,
        )
    return create_model(name, __base__=Content, **fields)


_MODELS = {name: _build_model(name, spec) for name, spec in BLOCKS.items()}


def validate_content(block_id: str, content: dict[str, Any]) -> dict[str, Any]:
    """Contenido limpio y completo de un bloque. Lanza `pydantic.ValidationError`."""
    return _MODELS[block_id].model_validate(content).model_dump(mode="json")
