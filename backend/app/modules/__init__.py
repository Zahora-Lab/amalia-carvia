"""Módulos de la API: una carpeta por dominio (`schemas`, `repository`, `service`, `router`).

`iter_routers()` incluye automáticamente el `router` de cada carpeta: añadir o quitar un módulo
es añadir o quitar su carpeta, sin tocar `main.py`.
"""

import importlib
import pkgutil
from collections.abc import Iterator

from fastapi import APIRouter


def iter_routers() -> Iterator[APIRouter]:
    for info in sorted(pkgutil.iter_modules(__path__), key=lambda module: module.name):
        if not info.ispkg:
            continue
        name = f"{__name__}.{info.name}.router"
        try:
            # El nombre sale de las carpetas del propio paquete, nunca de la petición.
            module = importlib.import_module(name)  # nosemgrep
        except ModuleNotFoundError as exc:
            if exc.name == name:
                continue  # carpeta sin router (solo servicios)
            raise
        router = getattr(module, "router", None)
        if isinstance(router, APIRouter):
            yield router
