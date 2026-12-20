"""Salud del servicio: `/health` (vivo) y `/health/ready` (dependencias accesibles)."""

from typing import Annotated

import httpx
from fastapi import APIRouter
from fastapi import Depends

from app.core.config import Settings
from app.core.deps import SettingsDep
from app.core.errors import ServiceUnavailableError

router = APIRouter(prefix="/health", tags=["health"])


class ReadinessChecker:
    """Comprueba que las dependencias externas responden. Devuelve las que fallan."""

    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    def failing(self) -> list[str]:
        failures: list[str] = []
        if not self._supabase_ok():
            failures.append("supabase")
        return failures

    def _supabase_ok(self) -> bool:
        try:
            response = httpx.get(
                f"{self._settings.supabase_base_url}/auth/v1/health",
                headers={"apikey": self._settings.supabase_anon_key.get_secret_value()},
                timeout=3,
            )
        except httpx.HTTPError:
            return False
        return response.is_success


def get_readiness_checker(settings: SettingsDep) -> ReadinessChecker:
    return ReadinessChecker(settings)


@router.get("")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/ready")
def ready(checker: Annotated[ReadinessChecker, Depends(get_readiness_checker)]) -> dict[str, str]:
    failures = checker.failing()
    if failures:
        raise ServiceUnavailableError(f"No responde: {', '.join(failures)}")
    return {"status": "ready"}
