"""Implementaciones en memoria para tests (mismo contrato que las reales)."""

from datetime import UTC
from datetime import datetime
from typing import Any
from uuid import uuid4

from app.core.security import Role
from app.integrations.http import IntegrationError
from app.modules.admins.schemas import Admin
from app.modules.cms.schemas import Block
from app.modules.cms.schemas import PublishedBlock
from app.modules.collections.catalog import INTERNAL
from app.modules.collections.catalog import CollectionName
from app.modules.collections.schemas import Item
from app.modules.collections.schemas import PublishedItem


class InMemoryCmsRepository:
    def __init__(self) -> None:
        self.blocks: dict[str, Block] = {}
        self.authors: dict[str, str] = {}

    def list_all(self) -> list[Block]:
        return list(self.blocks.values())

    def list_published(self) -> list[PublishedBlock]:
        return [
            PublishedBlock(id=b.id, hidden=b.hidden, content=None if b.hidden else b.content)
            for b in self.blocks.values()
        ]

    def save(
        self, block_id: str, *, content: dict[str, Any], hidden: bool, version: int, user_id: str
    ) -> Block | None:
        current = self.blocks.get(block_id)
        if (current.version if current else 0) != version:
            return None
        block = Block(
            id=block_id,
            content=content,
            hidden=hidden,
            version=version + 1,
            updated_at=datetime.now(UTC),
        )
        self.blocks[block_id] = block
        self.authors[block_id] = user_id
        return block


class InMemoryCollectionsRepository:
    def __init__(self) -> None:
        self.items: dict[str, Item] = {}
        self.deleted_files: list[tuple[str, str]] = []
        self.storage_works = True

    def list_all(self, name: CollectionName) -> list[Item]:
        return list(self.items.values())

    def list_published(self, name: CollectionName) -> list[PublishedItem]:
        return [
            PublishedItem(id=item.id, content=item.content)
            for item in self.items.values()
            if not item.hidden and item.content.get("type") != INTERNAL
        ]

    def get(self, name: CollectionName, item_id: str) -> Item | None:
        return self.items.get(item_id)

    def create(
        self, name: CollectionName, *, content: dict[str, Any], hidden: bool, user_id: str
    ) -> Item:
        return self._store(str(uuid4()), content, hidden, 1)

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
        return self._store(item_id, content, hidden, version + 1)

    def delete(self, name: CollectionName, item_id: str, version: int) -> bool:
        return self.items.pop(item_id, None) is not None

    def delete_file(self, bucket: str, path: str) -> bool:
        self.deleted_files.append((bucket, path))
        return self.storage_works

    def _store(self, item_id: str, content: dict[str, Any], hidden: bool, version: int) -> Item:
        item = Item(
            id=item_id,
            content=content,
            hidden=hidden,
            version=version,
            updated_at=datetime.now(UTC),
        )
        self.items[item_id] = item
        return item


class FakeSiteDeployer:
    enabled = True

    def __init__(self) -> None:
        self.calls = 0
        self.fails = False

    def deploy(self) -> None:
        self.calls += 1
        if self.fails:
            raise IntegrationError("site_deploy", "HTTP 500", status_code=500)


class InMemoryAccountsRepository:
    def __init__(self, accounts: list[Admin]) -> None:
        self.accounts = {account.id: account for account in accounts}

    def list_all(self) -> list[Admin]:
        return list(self.accounts.values())

    def get(self, user_id: str) -> Admin | None:
        return self.accounts.get(user_id)

    def create(self, email: str, role: Role) -> Admin:
        user_id = f"00000000-0000-0000-0000-{len(self.accounts):012d}"
        self.accounts[user_id] = Admin(id=user_id, email=email, role=role, last_sign_in_at=None)
        return self.accounts[user_id]

    def set_role(self, user_id: str, role: Role) -> Admin:
        self.accounts[user_id] = self.accounts[user_id].model_copy(update={"role": role})
        return self.accounts[user_id]
