"""Cómo traduce el repositorio entre el contenido y las filas de Supabase."""

from typing import Any
from unittest.mock import MagicMock

import httpx
import pytest
from pydantic import SecretStr
from supabase import PostgrestAPIError
from supabase import StorageException

from app.core.config import Settings
from app.core.errors import ForbiddenError
from app.db.supabase import user_client
from app.modules.collections.catalog import CollectionName
from app.modules.collections.catalog import validate_item
from app.modules.collections.repository import SupabaseCollectionsRepository

CONTENT = validate_item(
    CollectionName.AGENDA,
    {
        "type": "curso",
        "title": "Curso",
        "day": "2027-01-15",
        "start_time": "18:00",
        "location": "Sede",
    },
)
ROW: dict[str, Any] = {
    **CONTENT,
    "start_time": "18:00:00",
    "end_time": None,
    "id": "a",
    "hidden": False,
    "version": 1,
    "updated_at": "2026-12-29T10:00:00Z",
}


def test_empty_times_are_null_and_seconds_are_dropped() -> None:
    client = MagicMock()
    insert = client.table.return_value.insert
    insert.return_value.execute.return_value.data = [ROW]
    item = SupabaseCollectionsRepository(client).create(
        CollectionName.AGENDA, content=CONTENT, hidden=False, user_id="u"
    )
    client.table.assert_called_once_with("agenda_events")
    assert insert.call_args.args[0]["end_time"] is None
    assert item.content == CONTENT


def test_denied_by_rls() -> None:
    client = MagicMock()
    execute = client.table.return_value.insert.return_value.execute
    execute.side_effect = PostgrestAPIError({"code": "42501", "message": ""})
    with pytest.raises(ForbiddenError):
        SupabaseCollectionsRepository(client).create(
            CollectionName.AGENDA, content=CONTENT, hidden=False, user_id="u"
        )


def test_delete_file_reports_every_failure() -> None:
    client = MagicMock()
    remove = client.storage.from_.return_value.remove
    repository = SupabaseCollectionsRepository(client)
    remove.return_value = [{"name": "a.pdf"}]
    assert repository.delete_file("cms", "a.pdf")
    remove.return_value = []
    assert not repository.delete_file("cms", "a.pdf")
    for error in (StorageException("x"), httpx.ConnectError("x")):
        remove.side_effect = error
        assert not repository.delete_file("cms", "a.pdf")


def test_storage_acts_as_the_user(settings: Settings) -> None:
    """Sin esto Storage iría con la clave anónima y no podría borrar nada."""
    settings.supabase_anon_key = SecretStr("anon-key")
    client = user_client(settings, "token-de-ana")
    assert client.storage._client.headers["Authorization"] == "Bearer token-de-ana"
