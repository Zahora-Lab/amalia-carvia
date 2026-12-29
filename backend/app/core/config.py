"""Configuración de la API, leída de variables de entorno (y del `.env` de la raíz en local).

Seguro por defecto: sin `debug`, CORS cerrado y validaciones extra fuera de local.
Si falta algo obligatorio, la aplicación no arranca.
"""

from functools import lru_cache
from typing import Annotated
from typing import Literal
from typing import Self

from pydantic import AnyHttpUrl
from pydantic import Field
from pydantic import SecretStr
from pydantic import field_validator
from pydantic import model_validator
from pydantic_settings import BaseSettings
from pydantic_settings import NoDecode
from pydantic_settings import SettingsConfigDict

Environment = Literal["local", "test", "staging", "production"]

MIN_SECRET_LENGTH = 32


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        # El .env único vive en la raíz del monorepo; `backend/.env` lo sobrescribe si existe.
        env_file=("../.env", ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    # --- Entorno
    environment: Environment = "local"
    log_level: str = "INFO"
    app_version: str = "0.1.0"

    # --- API
    cors_origins: Annotated[list[str], NoDecode] = Field(
        default_factory=lambda: ["http://localhost:4321"]
    )
    rate_limit_default: str = "120/minute"
    rate_limit_storage_uri: str = "memory://"

    # --- Supabase
    supabase_url: AnyHttpUrl
    supabase_anon_key: SecretStr
    supabase_service_role_key: SecretStr

    # --- Autenticación (JWT de Supabase)
    supabase_jwt_secret: SecretStr | None = None
    jwt_audience: str = "authenticated"

    # --- CMS
    # Deploy hook que regenera la web al guardar (vacío: no se regenera sola).
    site_deploy_hook_url: SecretStr | None = None

    @model_validator(mode="before")
    @classmethod
    def _empty_strings_as_none(cls, data: object) -> object:
        """`CLAVE=` vacía en el .env cuenta como no definida (y falla si es obligatoria)."""
        if isinstance(data, dict):
            return {key: None if value == "" else value for key, value in data.items()}
        return data

    @field_validator("cors_origins", mode="before")
    @classmethod
    def _split_origins(cls, value: object) -> object:
        if isinstance(value, str):
            return [origin.strip() for origin in value.split(",") if origin.strip()]
        return value

    @model_validator(mode="after")
    def _validate_security(self) -> Self:
        if any(origin == "*" for origin in self.cors_origins):
            raise ValueError("CORS_ORIGINS no admite '*': enumera los orígenes permitidos")

        if self.is_deployed:
            insecure = [o for o in self.cors_origins if not o.startswith("https://")]
            if insecure:
                raise ValueError(f"CORS_ORIGINS solo admite https fuera de local: {insecure}")
            if self.supabase_url.scheme != "https":
                raise ValueError("SUPABASE_URL debe usar https fuera de local")
        return self

    @property
    def is_deployed(self) -> bool:
        return self.environment in ("staging", "production")

    @property
    def supabase_base_url(self) -> str:
        return str(self.supabase_url).rstrip("/")

    @property
    def jwt_issuer(self) -> str:
        return f"{self.supabase_base_url}/auth/v1"

    @property
    def jwks_url(self) -> str:
        return f"{self.jwt_issuer}/.well-known/jwks.json"


@lru_cache
def get_settings() -> Settings:
    # Los campos obligatorios vienen del entorno (pydantic-settings los rellena).
    return Settings()
