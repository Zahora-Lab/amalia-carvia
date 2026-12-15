# AGENTS.md

Instrucciones para agentes de IA (Claude Code, Cursor, Codex…) y para cualquier persona nueva
en el repo. Cada carpeta principal tiene su propio `AGENTS.md` con las reglas locales.

## Qué es esto

Los módulos del boilerplate que usa este proyecto están en `boilerplate.json`.

- `frontend/site` — web Astro (páginas estáticas con SEO) con islas React y Tailwind v4 (ADR 0009).
  Contenido en `src/data/content.ts`; tokens de diseño en `src/styles/global.css`.
- `backend` — API FastAPI (Python 3.12, uv).
- `supabase` — Postgres, Auth y Storage: migraciones, seed y tests de RLS (pgTAP).

## Comandos

| Tarea | Comando |
| --- | --- |
| Instalar | `npm install` |
| Instalar la API | `uv sync --directory backend` |
| Levantar Supabase local | `npm run db:start` (Docker) |
| Arrancar web + API | `npm run dev` |
| Arrancar Supabase + web + API | `npm run dev:all` |
| Comprobar todo | `npm run check` |
| Lint / formato | `npm run lint` / `npm run lint:fix` (Biome) |
| Tests de la API | `npm run api:test` |
| Nueva migración | `npm run db:new -- <nombre>` |
| Aplicar migraciones desde cero | `npm run db:reset` |
| Tests de RLS | `npm run db:test` |

## Reglas que no se rompen

- **RLS en todas las tablas**, con test de pgTAP. Denegación por defecto.
- **Nunca editar una migración ya fusionada**: crea una nueva.
- **El cliente `service` de Supabase salta RLS**: solo en servicios que ya autorizaron la operación (auditoría, jobs, admin), nunca en rutas públicas. Por defecto, `UserDbDep`.
- **Validación con Pydantic `extra="forbid"`** en todo esquema de entrada.
- **Sin secretos** en código, commits, logs ni `.env.example` (CI lo comprueba).
- **Sin datos personales en logs** ni en mensajes de error al cliente.
- **Conventional Commits** (`feat:`, `fix:`, `refactor:`, `chore:`…) y ramas `<nº-issue>-<slug>` desde `development`.
- **Sin residuos**: no dejes dependencias, variables o ficheros sin uso (knip y deptry en CI).

## Cómo trabajar

- Antes de terminar: `npm run check`.
- Si tocaste la BD: `npm run db:reset && npm run db:test`.
- Un dominio nuevo (tabla + API + UI): skill `new-module`.
- Una herramienta que no está en el proyecto (pagos, PWA, otra integración): mira primero si existe como módulo en el boilerplate (`boilerplate.json` indica de dónde sale este proyecto).
- Decisiones de arquitectura: un ADR corto en `docs/adr/`.
- Planes de trabajo largos: en `docs/plans/` y se borran al cerrarse.

## Skills (`.agents/skills/`)

| Skill | Para qué |
| --- | --- |
| `new-module` | Dominio completo: migración con RLS, repositorio, servicio, router, UI y tests |
| `new-migration` | Migración con timestamp, tipos regenerados y test de RLS |
| `new-integration` | Conector a un servicio externo con cliente HTTP común y modo fake |
| `security-review` | Revisión de un cambio contra `docs/security-checklist.md` |
| `release` | PR `development` → `main` con changelog y checklist de despliegue |
