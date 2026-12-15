# AGENTS.md

Instrucciones para agentes de IA (Claude Code, Cursor, Codex…) y para cualquier persona nueva
en el repo. Cada carpeta principal tiene su propio `AGENTS.md` con las reglas locales.

## Qué es esto

Los módulos del boilerplate que usa este proyecto están en `boilerplate.json`.

- `frontend/site` — web Astro (páginas estáticas con SEO) con islas React y Tailwind v4 (ADR 0009).
  Contenido en `src/data/content.ts`; tokens de diseño en `src/styles/global.css`.

## Comandos

| Tarea | Comando |
| --- | --- |
| Instalar | `npm install` |
| Arrancar todo | `npm run dev` |
| Comprobar todo | `npm run check` |
| Lint / formato | `npm run lint` / `npm run lint:fix` (Biome) |

## Reglas que no se rompen

- **Sin secretos** en código, commits, logs ni `.env.example` (CI lo comprueba).
- **Sin datos personales en logs** ni en mensajes de error al cliente.
- **Conventional Commits** (`feat:`, `fix:`, `refactor:`, `chore:`…) y ramas `<nº-issue>-<slug>` desde `development`.
- **Sin residuos**: no dejes dependencias, variables o ficheros sin uso (knip en CI).

## Cómo trabajar

- Antes de terminar: `npm run check`.
- Una herramienta que no está en el proyecto (pagos, PWA, otra integración): mira primero si existe como módulo en el boilerplate (`boilerplate.json` indica de dónde sale este proyecto).
- Decisiones de arquitectura: un ADR corto en `docs/adr/`.
- Planes de trabajo largos: en `docs/plans/` y se borran al cerrarse.

## Skills (`.agents/skills/`)

| Skill | Para qué |
| --- | --- |
| `security-review` | Revisión de un cambio contra `docs/security-checklist.md` |
| `release` | PR `development` → `main` con changelog y checklist de despliegue |
