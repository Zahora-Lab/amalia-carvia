import re
from pathlib import Path
from typing import Any

import pytest
from pydantic import ValidationError

from app.core.config import Settings

ENV_EXAMPLE = Path(__file__).resolve().parents[2] / ".env.example"
# Variables del .env.example que no lee la API (frontend y herramientas).
NON_API_KEYS = frozenset(
    [
        "SUPABASE_PROJECT_REF",
        "SUPABASE_ACCESS_TOKEN",
    ]
)

BASE: dict[str, Any] = {
    "_env_file": None,
    "supabase_url": "https://abc.supabase.co",
    "supabase_anon_key": "anon",
    "supabase_service_role_key": "service",
}
PRODUCTION: dict[str, Any] = {
    **BASE,
    "environment": "production",
    "cors_origins": "https://app.example.com",
}


def test_cors_wildcard_is_rejected() -> None:
    with pytest.raises(ValidationError, match="CORS_ORIGINS"):
        Settings(**BASE, cors_origins="*")


def test_cors_origins_from_comma_separated_string() -> None:
    settings = Settings(**BASE, cors_origins="http://a.test, http://b.test")
    assert settings.cors_origins == ["http://a.test", "http://b.test"]


def test_production_is_strict() -> None:
    assert Settings(**PRODUCTION).is_deployed
    with pytest.raises(ValidationError, match="CORS_ORIGINS"):
        Settings(**{**PRODUCTION, "cors_origins": "http://localhost:4321"})
    with pytest.raises(ValidationError, match="https"):
        Settings(**{**PRODUCTION, "supabase_url": "http://abc.supabase.co"})


def test_empty_values_count_as_missing() -> None:
    with pytest.raises(ValidationError):
        Settings(**{**BASE, "rate_limit_default": ""})


def test_env_example_matches_settings() -> None:
    """`.env.example` y `Settings` no pueden divergir (sin variables huérfanas)."""
    keys = set(re.findall(r"^([A-Z][A-Z0-9_]*)=", ENV_EXAMPLE.read_text(), flags=re.MULTILINE))
    api_keys = {key for key in keys if not key.startswith("PUBLIC_")} - NON_API_KEYS
    settings_keys = {name.upper() for name in Settings.model_fields}
    assert settings_keys - api_keys == set(), "Faltan en .env.example"
    assert api_keys - settings_keys == set(), "Sobran en .env.example (o faltan en Settings)"
