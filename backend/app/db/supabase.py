"""Clientes de Supabase.

Tres clientes, con responsabilidades distintas (defensa en profundidad):

- `user_client`: usa la clave anónima + el JWT del usuario. PostgREST aplica RLS como si fuera él.
  Es el cliente POR DEFECTO para cualquier acceso a datos de una petición.
- `anon_client`: la clave anónima sin sesión. Para las rutas públicas (contenido publicado).
- `service_client`: usa la service role key y SALTA RLS. Solo para servicios que ya han autorizado
  la operación en código (auditoría, jobs, administración). Nunca en rutas públicas.

Si en el futuro el proyecto migra a un Postgres externo, solo cambian los repositorios que usan
estos clientes: routers, servicios y frontend no se tocan.
"""

from functools import cache
from typing import Annotated

from fastapi import Depends
from supabase import Client
from supabase import ClientOptions
from supabase import create_client

from app.core.config import Settings
from app.core.deps import SettingsDep
from app.core.security import CurrentUserDep


def _options() -> ClientOptions:
    return ClientOptions(auto_refresh_token=False, persist_session=False)


def anon_client(settings: Settings) -> Client:
    return create_client(
        settings.supabase_base_url,
        settings.supabase_anon_key.get_secret_value(),
        options=_options(),
    )


def user_client(settings: Settings, access_token: str) -> Client:
    client = anon_client(settings)
    client.postgrest.auth(access_token)
    # Storage aún no se ha creado: tomará esta cabecera y aplicará también las políticas.
    client.options.headers["Authorization"] = f"Bearer {access_token}"
    return client


@cache
def _service_client(url: str, key: str) -> Client:
    return create_client(url, key, options=_options())


def service_client(settings: Settings) -> Client:
    return _service_client(
        settings.supabase_base_url, settings.supabase_service_role_key.get_secret_value()
    )


def get_anon_db(settings: SettingsDep) -> Client:
    return anon_client(settings)


def get_user_db(settings: SettingsDep, user: CurrentUserDep) -> Client:
    return user_client(settings, user.token)


def get_service_db(settings: SettingsDep) -> Client:
    return service_client(settings)


AnonDbDep = Annotated[Client, Depends(get_anon_db)]
UserDbDep = Annotated[Client, Depends(get_user_db)]
ServiceDbDep = Annotated[Client, Depends(get_service_db)]
