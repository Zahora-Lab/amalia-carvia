"""Entrada de la API en Vercel, que busca una variable `app` (ver `tool.vercel` en pyproject)."""

from app.main import create_app

app = create_app()
