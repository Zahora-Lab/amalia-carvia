"""Acceso a datos del CMS. Es la única pieza del módulo que conoce Supabase."""

from typing import Any
from typing import Protocol

from supabase import Client
from supabase import PostgrestAPIError

from app.core.errors import ForbiddenError
from app.modules.cms.schemas import Block
from app.modules.cms.schemas import PublishedBlock

TABLE = "cms_blocks"
COLUMNS = "id, content, hidden, version, updated_at"
UNIQUE_VIOLATION = "23505"
INSUFFICIENT_PRIVILEGE = "42501"


class CmsRepository(Protocol):
    def list_all(self) -> list[Block]: ...
    def save(
        self, block_id: str, *, content: dict[str, Any], hidden: bool, version: int, user_id: str
    ) -> Block | None:
        """Guarda si `version` sigue siendo la última; `None` si alguien guardó antes."""
        ...


class PublishedRepository(Protocol):
    def list_published(self) -> list[PublishedBlock]: ...


def _rows(data: Any) -> list[dict[str, Any]]:
    return [row for row in data if isinstance(row, dict)] if isinstance(data, list) else []


class SupabaseCmsRepository:
    """Usa el cliente de la usuaria: RLS comprueba que su cuenta sigue siendo de admin."""

    def __init__(self, client: Client) -> None:
        self._client = client

    def list_all(self) -> list[Block]:
        response = self._client.table(TABLE).select(COLUMNS).execute()
        return [Block.model_validate(row) for row in _rows(response.data)]

    def save(
        self, block_id: str, *, content: dict[str, Any], hidden: bool, version: int, user_id: str
    ) -> Block | None:
        values: dict[str, Any] = {
            "content": content,
            "hidden": hidden,
            "version": version + 1,
            "updated_by": user_id,
        }
        table = self._client.table(TABLE)
        try:
            if version == 0:
                response = table.insert({"id": block_id, **values}).execute()
            else:
                response = table.update(values).eq("id", block_id).eq("version", version).execute()
        except PostgrestAPIError as exc:
            if exc.code == UNIQUE_VIOLATION:
                return None
            if exc.code == INSUFFICIENT_PRIVILEGE:
                raise ForbiddenError from exc
            raise
        rows = _rows(response.data)
        if rows:
            return Block.model_validate(rows[0])
        # Nada actualizado: o alguien guardó antes, o RLS ya no deja ver el bloque (sin acceso).
        visible = self._client.table(TABLE).select("id").eq("id", block_id).execute()
        if not _rows(visible.data):
            raise ForbiddenError
        return None


class SupabasePublishedRepository:
    """Lee con la clave anónima lo que la base de datos considera público."""

    def __init__(self, client: Client) -> None:
        self._client = client

    def list_published(self) -> list[PublishedBlock]:
        response = self._client.rpc("published_content", {}).execute()
        return [PublishedBlock.model_validate(row) for row in _rows(response.data)]
