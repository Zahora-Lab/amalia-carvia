"""Dependencias comunes de FastAPI."""

from typing import Annotated

from fastapi import Depends
from fastapi import Request

from app.core.config import Settings


def get_app_settings(request: Request) -> Settings:
    """Los ajustes con los que se creó la app (permite tests con ajustes propios)."""
    settings: Settings = request.app.state.settings
    return settings


SettingsDep = Annotated[Settings, Depends(get_app_settings)]
