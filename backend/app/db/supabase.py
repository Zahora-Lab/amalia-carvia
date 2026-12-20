"""Clientes de Supabase.

Dos clientes, con responsabilidades distintas (defensa en profundidad):

- `user_client`: usa la clave anónima + el JWT del usuario. PostgREST aplica RLS como si fuera él.
  Es el cliente POR DEFECTO para cualquier acceso a datos de una petición.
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


def _options() -> ClientOptions:
    return ClientOptions(auto_refresh_token=False, persist_session=False)


@cache
def _service_client(url: str, key: str) -> Client:
    return create_client(url, key, options=_options())


def service_client(settings: Settings) -> Client:
    return _service_client(
        settings.supabase_base_url, settings.supabase_service_role_key.get_secret_value()
    )


def get_service_db(settings: SettingsDep) -> Client:
    return service_client(settings)


ServiceDbDep = Annotated[Client, Depends(get_service_db)]
