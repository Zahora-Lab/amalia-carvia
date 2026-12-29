from collections.abc import Iterator
from typing import Any

import httpx
import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.integrations.site_deploy import get_site_deployer
from app.modules.collections.catalog import CollectionName
from app.modules.collections.catalog import validate_item
from app.modules.collections.router import get_collections_repository
from app.modules.collections.router import get_published_collections_repository
from tests.conftest import TokenFactory
from tests.conftest import auth
from tests.fakes import FakeSiteDeployer
from tests.fakes import InMemoryCollectionsRepository

EVENT = {
    "type": "taller",
    "title": "Taller",
    "day": "2027-01-15",
    "start_time": "18:00",
    "location": "Sede",
}
PATH = "0b6f6c1e-8c5e-4a57-9d2b-1a2b3c4d5e6f.pdf"
OTHER_PATH = "1b6f6c1e-8c5e-4a57-9d2b-1a2b3c4d5e6f.pdf"


def file(bucket: str, path: str = PATH) -> dict[str, Any]:
    return {"bucket": bucket, "path": path, "name": "Acta.pdf", "size": 10}


ACTA = {"type": "acta", "title": "Acta de enero", "file": file("cms")}
INTERNAL = {"type": "interno", "title": "Cuentas", "file": file("cms-private")}


@pytest.fixture
def repository() -> InMemoryCollectionsRepository:
    return InMemoryCollectionsRepository()


@pytest.fixture
def deployer() -> FakeSiteDeployer:
    return FakeSiteDeployer()


@pytest.fixture
def api(
    client: TestClient,
    repository: InMemoryCollectionsRepository,
    deployer: FakeSiteDeployer,
    make_token: TokenFactory,
) -> Iterator[TestClient]:
    overrides = client.app.dependency_overrides  # type: ignore[attr-defined]
    overrides[get_collections_repository] = lambda: repository
    overrides[get_published_collections_repository] = lambda: repository
    overrides[get_site_deployer] = lambda: deployer
    client.headers.update(auth(make_token(role="admin")))
    yield client


def create(api: TestClient, name: str, content: dict[str, Any], **extra: Any) -> dict[str, Any]:
    response = api.post(f"/collections/{name}", json={"content": content, **extra})
    assert response.status_code == 201, response.text
    result: dict[str, Any] = response.json()
    return result


def update(
    api: TestClient, item: dict[str, Any], content: dict[str, Any], version: int = 1
) -> httpx.Response:
    response: httpx.Response = api.put(
        f"/collections/documents/{item['id']}", json={"content": content, "version": version}
    )
    return response


def test_create_edit_and_delete(api: TestClient, deployer: FakeSiteDeployer) -> None:
    created = create(api, "agenda", EVENT)
    assert created["publication"] == "started"
    item = created["item"]
    url = f"/collections/agenda/{item['id']}"
    saved = api.put(url, json={"content": {**EVENT, "type": "curso"}, "version": 1})
    assert saved.json()["item"]["content"]["type"] == "curso"
    assert saved.json()["item"]["version"] == 2
    assert len(api.get("/collections/agenda").json()) == 1
    assert api.delete(url, params={"version": 1}).status_code == 409
    assert api.delete(url, params={"version": 2}).status_code == 200
    assert api.get("/collections/agenda").json() == []
    assert deployer.calls == 3


def test_stale_and_missing_items(api: TestClient) -> None:
    item = create(api, "documents", ACTA)["item"]
    assert update(api, item, ACTA).status_code == 200
    stale = update(api, item, ACTA)
    assert stale.status_code == 409
    assert stale.json()["error"]["code"] == "stale_version"
    missing = {"id": "00000000-0000-0000-0000-000000000000"}
    assert update(api, missing, ACTA).status_code == 404
    assert api.get("/collections/otra").status_code == 422


def test_internal_documents_never_reach_the_public_site(
    api: TestClient, deployer: FakeSiteDeployer
) -> None:
    assert create(api, "documents", INTERNAL)["publication"] == "unneeded"
    assert create(api, "documents", ACTA, hidden=True)["publication"] == "unneeded"
    assert deployer.calls == 0
    del api.headers["Authorization"]
    assert api.get("/collections/published").json()["documents"] == []


@pytest.mark.parametrize(
    "content",
    [{**INTERNAL, "file": file("cms")}, {**ACTA, "file": file("cms-private")}],
)
def test_file_bucket_must_match_the_type(api: TestClient, content: dict[str, Any]) -> None:
    response = api.post("/collections/documents", json={"content": content})
    assert response.status_code == 422
    assert response.json()["error"]["details"][0]["loc"] == ["body", "content", "file"]


def test_reclassifying_removes_the_public_file(
    api: TestClient, repository: InMemoryCollectionsRepository, deployer: FakeSiteDeployer
) -> None:
    item = create(api, "documents", ACTA)["item"]
    response = update(api, item, {**INTERNAL, "file": file("cms-private", OTHER_PATH)})
    assert response.json()["publication"] == "started"  # hay que quitarlo de la web
    assert response.json()["file_left"] is False
    assert repository.deleted_files == [("cms", PATH)]
    assert deployer.calls == 2


def test_files_in_use_are_kept_and_failures_are_reported(
    api: TestClient, repository: InMemoryCollectionsRepository
) -> None:
    item = create(api, "documents", ACTA)["item"]
    update(api, item, {**ACTA, "title": "Otro título"})
    assert repository.deleted_files == []
    repository.storage_works = False
    deleted = api.delete(f"/collections/documents/{item['id']}", params={"version": 2})
    assert deleted.json()["file_left"] is True


def test_only_admins(api: TestClient, make_token: TokenFactory) -> None:
    api.headers.update(auth(make_token(role="user")))
    assert api.get("/collections/documents").status_code == 403
    assert api.post("/collections/news", json={"content": {}}).status_code == 403


@pytest.mark.parametrize(
    "change",
    [
        {"type": "fiesta"},
        {"day": "2027-02-30"},
        {"day": "2027-W01-1"},
        {"start_time": "25:00"},
        {"end_time": "9:00"},
        {"location": " "},
        {"inventado": 1},
    ],
)
def test_events_are_validated(change: dict[str, Any]) -> None:
    assert validate_item(CollectionName.AGENDA, EVENT)["end_time"] == ""
    with pytest.raises(ValidationError):
        validate_item(CollectionName.AGENDA, {**EVENT, **change})


@pytest.mark.parametrize("path", ["../otro/secreto.pdf", "a.pdf", f"carpeta/{PATH}"])
def test_file_paths_are_the_generated_ones(path: str) -> None:
    with pytest.raises(ValidationError):
        validate_item(CollectionName.DOCUMENTS, {**ACTA, "file": file("cms", path)})
