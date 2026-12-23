from collections.abc import Iterator
from typing import Any

import httpx
import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.core.config import Settings
from app.integrations.http import IntegrationError
from app.integrations.site_deploy import HookSiteDeployer
from app.integrations.site_deploy import NoSiteDeployer
from app.integrations.site_deploy import get_site_deployer
from app.modules.cms.catalog import BLOCKS
from app.modules.cms.catalog import validate_content
from app.modules.cms.router import get_cms_repository
from app.modules.cms.router import get_published_repository
from tests.conftest import TokenFactory
from tests.conftest import auth
from tests.fakes import FakeSiteDeployer
from tests.fakes import InMemoryCmsRepository

QUOTE = {"text": "Juntas", "source": "1904"}
PHOTO = {"type": "image", "src": "/images/a.webp", "alt": "Una foto"}
EVENT = {
    "id": "a",
    "title": "Asamblea",
    "day": "2027-01-15",
    "startTime": "18:00",
    "location": "Sede",
}


@pytest.fixture
def repository() -> InMemoryCmsRepository:
    return InMemoryCmsRepository()


@pytest.fixture
def deployer() -> FakeSiteDeployer:
    return FakeSiteDeployer()


@pytest.fixture
def cms(
    client: TestClient,
    repository: InMemoryCmsRepository,
    deployer: FakeSiteDeployer,
    make_token: TokenFactory,
) -> Iterator[TestClient]:
    overrides = client.app.dependency_overrides  # type: ignore[attr-defined]
    overrides[get_cms_repository] = lambda: repository
    overrides[get_published_repository] = lambda: repository
    overrides[get_site_deployer] = lambda: deployer
    client.headers.update(auth(make_token(role="admin")))
    yield client


def save(cms: TestClient, block: str, content: dict[str, Any], **extra: Any) -> httpx.Response:
    return cms.put(f"/cms/blocks/{block}", json={"content": content, "version": 0, **extra})


def test_save_stores_the_block_and_regenerates_the_site(
    cms: TestClient, repository: InMemoryCmsRepository, deployer: FakeSiteDeployer
) -> None:
    response = save(cms, "home.quote", QUOTE)
    assert response.status_code == 200
    assert response.json()["publication"] == "started"
    assert response.json()["block"]["version"] == 1
    assert deployer.calls == 1
    assert repository.authors["home.quote"] == "11111111-1111-1111-1111-111111111111"
    assert [b["content"] for b in cms.get("/cms/blocks").json()] == [QUOTE]


def test_stale_version_is_a_conflict_and_does_not_deploy(
    cms: TestClient, deployer: FakeSiteDeployer
) -> None:
    save(cms, "home.quote", QUOTE)
    response = save(cms, "home.quote", {**QUOTE, "text": "Otra"})
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "stale_version"
    assert deployer.calls == 1
    assert save(cms, "home.quote", {**QUOTE, "text": "Otra"}, version=1).status_code == 200


def test_failed_deploy_keeps_the_change(cms: TestClient, deployer: FakeSiteDeployer) -> None:
    deployer.fails = True
    response = save(cms, "home.quote", QUOTE)
    assert response.status_code == 200
    assert response.json()["publication"] == "failed"
    deployer.fails = False
    assert cms.post("/cms/publish").json() == {"publication": "started"}


def test_unknown_block_is_404(cms: TestClient) -> None:
    assert save(cms, "home.nada", {}).status_code == 404


def test_invalid_content_is_422_without_echoing_it(
    cms: TestClient, deployer: FakeSiteDeployer
) -> None:
    response = save(cms, "home.quote", {"text": "", "secreto": "valor-privado"})
    assert response.status_code == 422
    assert "valor-privado" not in response.text
    assert deployer.calls == 0


def test_published_is_public(cms: TestClient) -> None:
    save(cms, "home.quote", QUOTE, hidden=True)
    del cms.headers["Authorization"]
    response = cms.get("/cms/published")
    assert response.status_code == 200
    assert response.json() == [{"id": "home.quote", "hidden": True, "content": None}]


def test_writes_need_admin(cms: TestClient, make_token: TokenFactory) -> None:
    cms.headers.update(auth(make_token(role="user")))
    assert save(cms, "home.quote", QUOTE).status_code == 403
    assert cms.post("/cms/publish").status_code == 403


# ------------------------------------------------------------------ catálogo y validación


def test_every_block_builds_its_model() -> None:
    for name in BLOCKS:
        with pytest.raises(ValidationError):
            validate_content(name, {"campo_inventado": 1})


@pytest.mark.parametrize(
    "src",
    ["javascript:alert(1)", "http://example.com/a.png", "//evil.com/a.png", "data:text/html,x", ""],
)
def test_unsafe_urls_are_rejected(src: str) -> None:
    with pytest.raises(ValidationError):
        validate_content("nosotras.gallery", {"media": [{**PHOTO, "src": src}]})


@pytest.mark.parametrize(
    "src", ["/images/a.webp", "https://x.supabase.co/a.webp", "http://127.0.0.1:54321/a.webp"]
)
def test_safe_urls_are_accepted(src: str) -> None:
    validate_content("nosotras.gallery", {"media": [{**PHOTO, "src": src}]})


def test_media_needs_alternative_text() -> None:
    with pytest.raises(ValidationError):
        validate_content("nosotras.gallery", {"media": [{**PHOTO, "alt": " "}]})


@pytest.mark.parametrize(
    "change",
    [
        {"day": "2027-02-30"},
        {"day": "2027-W01-1"},
        {"startTime": "25:00"},
        {"endTime": "9:00"},
        {"id": "Con Espacios"},
    ],
)
def test_calendar_events_are_validated(change: dict[str, str]) -> None:
    assert validate_content("home.agenda", {"items": [EVENT]})["items"][0]["endTime"] == ""
    with pytest.raises(ValidationError):
        validate_content("home.agenda", {"items": [{**EVENT, **change}]})


def test_item_ids_are_unique() -> None:
    with pytest.raises(ValidationError, match="repetidos"):
        validate_content("home.agenda", {"items": [EVENT, EVENT]})


def test_fixed_items_cannot_be_added_or_removed() -> None:
    def item(name: str) -> dict[str, str]:
        return {"id": name, "title": "T", "description": "D"}

    ids = ["mision", "vision", "actuacion", "proyeccion"]
    content = {"title": "Propósito", "items": [item(name) for name in ids]}
    validate_content("nosotras.purpose", content)
    with pytest.raises(ValidationError, match="fijos"):
        validate_content("nosotras.purpose", {**content, "items": [item("mision")]})


# ------------------------------------------------------------------------- deploy hook


def test_deployer_depends_on_the_hook(settings: Settings) -> None:
    assert isinstance(get_site_deployer(settings), NoSiteDeployer)
    data = {**settings.model_dump(), "site_deploy_hook_url": "https://hook.test/x"}
    assert isinstance(get_site_deployer(Settings(**data, _env_file=None)), HookSiteDeployer)


def test_hook_deployer_posts_and_reports_errors() -> None:
    calls: list[str] = []

    def handler(request: httpx.Request) -> httpx.Response:
        calls.append(f"{request.method} {request.url}")
        return httpx.Response(201 if len(calls) == 1 else 404)

    client = httpx.Client(transport=httpx.MockTransport(handler))
    deployer = HookSiteDeployer("https://hook.test/x", client)
    deployer.deploy()
    assert calls == ["POST https://hook.test/x"]
    with pytest.raises(IntegrationError):
        deployer.deploy()
