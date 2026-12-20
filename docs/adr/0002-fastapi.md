# 0002 · FastAPI para la API

**Contexto.** Salvida usa FastAPI y days2fix Flask. En days2fix la validación era manual
(`pick()`) y sin tipos.

**Decisión.** FastAPI + Pydantic v2 + pydantic-settings, con uv como gestor de dependencias.

**Consecuencias.** Validación y documentación OpenAPI integradas, tipado estricto con mypy y
configuración segura por defecto. El equipo mantiene un solo framework de backend.
