# Backend (FastAPI)

## Estructura

- `app/core/`: configuración, errores, middleware, logs, rate limit y observabilidad. Cambios
  aquí afectan a toda la API: con tests.
- `app/db/supabase.py`: cliente de servicio (salta RLS) y, con auth, cliente del usuario (RLS, por defecto).
- `app/modules/<dominio>/`: `schemas.py` (Pydantic), `repository.py` (único que conoce la BD),
  `service.py` (reglas de negocio) y `router.py` (HTTP). Cada carpeta con `router.py` se registra
  sola en la app (`app/modules/__init__.py`).
- `app/integrations/`: cliente HTTP común (`request_with_retry`) y conectores con versión fake.

## Reglas

- **Imports de uno en uno** (`force-single-line` de ruff): así el proyecto se puede recortar por
  módulos sin que el ordenado de imports los fusione.
- Endpoints `def` (síncronos) si usan supabase-py, que es síncrono: FastAPI los ejecuta en un hilo y no bloquean el event loop.
- Dependencias con `Annotated` (`SettingsDep`, `CurrentUserDep`, `UserDbDep`…).
- Errores: lanza subclases de `AppError` (`NotFoundError`, `ForbiddenError`…). Nunca devuelvas
  `str(exc)` al cliente. Errores no previstos: `capture_exception` de `app.core.observability`.
- Esquemas de entrada con `extra="forbid"` y límites (`max_length`, `ge`, `le`).
- Endpoints sensibles o públicos: `dependencies=[Depends(rate_limit("5/minute"))]`.
- Logs con `structlog.get_logger(__name__)`, sin datos personales ni tokens.
- Configuración nueva: campo en `app/core/config.py` y variable en `.env.example` (un test lo comprueba).

## Comandos

`uv run pytest` · `uv run ruff check --fix . && uv run ruff format .` · `uv run mypy app` · `uv run deptry .`
