"""Acceso a datos de las colecciones. Es la única pieza del módulo que conoce Supabase."""

from collections.abc import Iterator
from contextlib import contextmanager
from typing import Any
from typing import Protocol

import httpx
from supabase import Client
from supabase import PostgrestAPIError
from supabase import StorageException

from app.core.errors import ForbiddenError
from app.modules.collections.catalog import COLLECTIONS
from app.modules.collections.catalog import CollectionName
from app.modules.collections.catalog import from_row
from app.modules.collections.catalog import to_row
from app.modules.collections.schemas import Item
from app.modules.collections.schemas import PublishedItem

INSUFFICIENT_PRIVILEGE = "42501"
# PostgREST devuelve como mucho 1000 filas por petición.
PAGE_SIZE = 1000


class CollectionsRepository(Protocol):
    def list_all(self, name: CollectionName) -> list[Item]: ...
    def get(self, name: CollectionName, item_id: str) -> Item | None: ...
    def create(
        self, name: CollectionName, *, content: dict[str, Any], hidden: bool, user_id: str
    ) -> Item: ...
    def update(
        self,
        name: CollectionName,
        item_id: str,
        *,
        content: dict[str, Any],
        hidden: bool,
        version: int,
        user_id: str,
    ) -> Item | None:
        """Guarda si `version` sigue siendo la última; `None` si alguien guardó antes."""
        ...

    def delete(self, name: CollectionName, item_id: str, version: int) -> bool: ...
    def delete_file(self, bucket: str, path: str) -> bool: ...


class PublishedCollectionsRepository(Protocol):
    def list_published(self, name: CollectionName) -> list[PublishedItem]: ...


def _rows(data: Any) -> list[dict[str, Any]]:
    return [row for row in data if isinstance(row, dict)] if isinstance(data, list) else []


def _select(client: Client, name: CollectionName, columns: list[str]) -> list[dict[str, Any]]:
    spec = COLLECTIONS[name]
    rows: list[dict[str, Any]] = []
    while True:
        query = client.table(spec.table).select(", ".join(columns))
        for column in [*spec.order, "id"]:
            query = query.order(
                column.removeprefix("-"), desc=column.startswith("-"), nullsfirst=False
            )
        page = _rows(query.range(len(rows), len(rows) + PAGE_SIZE - 1).execute().data)
        rows += page
        if len(page) < PAGE_SIZE:
            return rows


@contextmanager
def _permissions() -> Iterator[None]:
    try:
        yield
    except PostgrestAPIError as exc:
        if exc.code == INSUFFICIENT_PRIVILEGE:
            raise ForbiddenError from exc
        raise


class SupabaseCollectionsRepository:
    """Usa el cliente de la usuaria: RLS comprueba que su cuenta sigue siendo de admin."""

    def __init__(self, client: Client) -> None:
        self._client = client

    def list_all(self, name: CollectionName) -> list[Item]:
        columns = ["id", "hidden", "version", "updated_at", *COLLECTIONS[name].fields]
        return [_item(name, row) for row in _select(self._client, name, columns)]

    def get(self, name: CollectionName, item_id: str) -> Item | None:
        table = self._client.table(COLLECTIONS[name].table)
        rows = _rows(table.select("*").eq("id", item_id).execute().data)
        return _item(name, rows[0]) if rows else None

    def create(
        self, name: CollectionName, *, content: dict[str, Any], hidden: bool, user_id: str
    ) -> Item:
        values = {**to_row(name, content), "hidden": hidden, "updated_by": user_id}
        with _permissions():
            response = self._client.table(COLLECTIONS[name].table).insert(values).execute()
        return _item(name, _rows(response.data)[0])

    def update(
        self,
        name: CollectionName,
        item_id: str,
        *,
        content: dict[str, Any],
        hidden: bool,
        version: int,
        user_id: str,
    ) -> Item | None:
        values = {
            **to_row(name, content),
            "hidden": hidden,
            "version": version + 1,
            "updated_by": user_id,
        }
        table = self._client.table(COLLECTIONS[name].table)
        with _permissions():
            response = table.update(values).eq("id", item_id).eq("version", version).execute()
        rows = _rows(response.data)
        return _item(name, rows[0]) if rows else None

    def delete(self, name: CollectionName, item_id: str, version: int) -> bool:
        table = self._client.table(COLLECTIONS[name].table)
        with _permissions():
            response = table.delete().eq("id", item_id).eq("version", version).execute()
        return bool(_rows(response.data))

    def delete_file(self, bucket: str, path: str) -> bool:
        """`False` si Storage falla o no borra nada (sin permiso responde con una lista vacía)."""
        try:
            return bool(self._client.storage.from_(bucket).remove([path]))
        except (StorageException, httpx.HTTPError):
            return False


class SupabasePublishedCollectionsRepository:
    """Lee con la clave anónima: RLS deja fuera lo oculto y lo interno."""

    def __init__(self, client: Client) -> None:
        self._client = client

    def list_published(self, name: CollectionName) -> list[PublishedItem]:
        rows = _select(self._client, name, ["id", *COLLECTIONS[name].fields])
        return [PublishedItem(id=row["id"], content=from_row(name, row)) for row in rows]


def _item(name: CollectionName, row: dict[str, Any]) -> Item:
    return Item(
        id=row["id"],
        content=from_row(name, row),
        hidden=row["hidden"],
        version=row["version"],
        updated_at=row["updated_at"],
    )
