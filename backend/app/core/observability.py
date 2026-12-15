"""Observabilidad: captura de errores y contexto de la petición.

El resto del código llama solo a estas funciones, así Sentry es un módulo opcional: sin él,
los errores siguen yendo a los logs y estas funciones no hacen nada más.
"""

from app.core.config import Settings


def init_observability(settings: Settings) -> None:
    """Inicializa el envío de errores y trazas (si hay un proveedor configurado)."""


def capture_exception(exc: BaseException) -> None:
    """Envía una excepción no prevista al proveedor de errores."""


def set_tag(key: str, value: str) -> None:
    """Etiqueta los errores de la petición actual (p. ej. con el request_id)."""


def set_user(user_id: str) -> None:
    """Asocia los errores al usuario (solo su id, nunca datos personales)."""
