"""Cómo interpreta el repositorio las respuestas de Supabase al guardar."""

from typing import Any
from unittest.mock import MagicMock

import pytest
from supabase import PostgrestAPIError

from app.core.errors import ForbiddenError
from app.modules.cms.repository import SupabaseCmsRepository

ROW = {
    "id": "home.quote",
    "content": {"text": "a"},
    "hidden": False,
    "version": 2,
    "updated_at": "2026-12-23T10:00:00Z",
}


def _save(client: MagicMock, version: int) -> Any:
    return SupabaseCmsRepository(client).save(
        "home.quote", content={"text": "a"}, hidden=False, version=version, user_id="u"
    )


def _client(*, updated: list[Any], visible: list[Any]) -> MagicMock:
    client = MagicMock()
    table = client.table.return_value
    table.update.return_value.eq.return_value.eq.return_value.execute.return_value.data = updated
    table.select.return_value.eq.return_value.execute.return_value.data = visible
    return client


def test_update_filters_by_version() -> None:
    client = _client(updated=[ROW], visible=[])
    assert _save(client, 1).version == 2
    update = client.table.return_value.update
    assert update.call_args.args[0]["version"] == 2
    update.return_value.eq.return_value.eq.assert_called_once_with("version", 1)


def test_nothing_updated_is_a_conflict_or_lost_access() -> None:
    assert _save(_client(updated=[], visible=[{"id": "home.quote"}]), 1) is None
    with pytest.raises(ForbiddenError):
        _save(_client(updated=[], visible=[]), 1)


def test_insert_errors() -> None:
    client = MagicMock()
    execute = client.table.return_value.insert.return_value.execute
    execute.side_effect = PostgrestAPIError({"code": "23505", "message": ""})
    assert _save(client, 0) is None
    execute.side_effect = PostgrestAPIError({"code": "42501", "message": ""})
    with pytest.raises(ForbiddenError):
        _save(client, 0)
    execute.side_effect = PostgrestAPIError({"code": "XX000", "message": ""})
    with pytest.raises(PostgrestAPIError):
        _save(client, 0)
