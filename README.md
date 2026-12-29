# amalia-carvia

Proyecto creado con el [boilerplate de Zahora Lab](https://github.com/Zahora-Lab/boiler_plate). Módulos: `astro`, `react`, `api`, `supabase`, `auth` (ver `boilerplate.json`).

## Stack

| Capa | Tecnología |
| --- | --- |
| Web | Astro 7, páginas estáticas con SEO |
| Islas interactivas | React 19 dentro de Astro, montadas con `IslandRoot` |
| UI | Ant Design 6 (única librería de componentes) · i18n con i18next |
| Datos en el cliente | TanStack Query |
| API | FastAPI + Pydantic v2 · Python 3.12 con uv |
| Base de datos | Supabase: Postgres con RLS, Auth, Storage |
| Calidad | Biome · knip · TypeScript estricto |
| Calidad (frontend) | Vitest + Testing Library |
| Calidad (API) | ruff · mypy · pytest · deptry |
| Calidad (BD) | pgTAP · `supabase db lint` |
| Git | Husky + lint-staged + commitlint (Conventional Commits) |
| CI/CD | GitHub Actions |
| Despliegue | Vercel (frontend) |
| Despliegue (API) | Vercel (`backend/`); imagen Docker en GHCR como alternativa |
| Despliegue (BD) | Supabase CLI (migraciones) |
| Observabilidad | structlog (JSON) con `request_id` |
| Agentes de IA | `AGENTS.md` + `.agents/skills` (enlazado en `.claude/skills`) |

## Índice

1. [Arquitectura](#arquitectura)
2. [Estructura del repositorio](#estructura-del-repositorio)
3. [Empezar en local](#empezar-en-local)
4. [Comandos](#comandos)
5. [Variables de entorno](#variables-de-entorno)
6. [Backend](#backend)
7. [Base de datos](#base-de-datos)
8. [Frontend](#frontend)
9. [Seguridad](#seguridad)
10. [Calidad y hooks de git](#calidad-y-hooks-de-git)
11. [CI/CD y despliegue](#cicd-y-despliegue)
12. [Agentes de IA](#agentes-de-ia)
13. [Convenciones](#convenciones)
14. [Problemas frecuentes](#problemas-frecuentes)

---

## Arquitectura

El navegador usa Supabase solo para **iniciar sesión**; todos los datos de negocio pasan por la
**API**, que verifica el token, aplica roles y ámbitos, valida y consulta Postgres con el JWT del
usuario para que **RLS** actúe como segunda barrera.

```mermaid
flowchart LR
  subgraph NAV["Navegador"]
    SITE["Web Astro<br/>HTML estático"]
    SHARED["@repo/shared<br/>Ant Design · i18n · providers"]
  end
  CDN["Vercel<br/>CDN + cabeceras de seguridad"]
  CDN --> SITE
  SITE -- islas --- SHARED
  subgraph API["API FastAPI · Docker"]
    MW["Middleware<br/>CORS · request_id · cabeceras · rate limit"]
    MOD["Módulos<br/>router → servicio → repositorio"]
  end
  MW --> MOD
  subgraph SB["Supabase · región UE"]
    PG[("Postgres<br/>RLS en todas las tablas")]
    STO["Storage"]
  end
  SHARED -- "Bearer JWT" --> MW
  MOD -- "cliente service (auditoría, admin)" --> PG
  MOD --> STO
```

### Decisiones clave

| Decisión | Por qué | ADR |
| --- | --- | --- |
| Supabase como base, acceso a datos detrás de repositorios | Productivo hoy y migrable a un Postgres propio mañana | [0001](docs/adr/0001-supabase-como-base.md) |
| FastAPI | Validación y tipos integrados | [0002](docs/adr/0002-fastapi.md) |
| Astro para webs y SPA para apps, con código compartido | Cada tipo de proyecto con la herramienta adecuada | [0003](docs/adr/0003-dos-variantes-de-frontend.md) |
| Ant Design como única librería de componentes | Coherencia y menos dependencias | [0004](docs/adr/0004-ant-design.md) |
| Biome + Husky + Conventional Commits | Una herramienta rápida y hooks desde el día 1 | [0007](docs/adr/0007-biome-y-husky.md) |
| Gestión de contenidos propia en `/admin/`, por bloques | La asociación edita la web sin desarrolladores | [0011](docs/adr/0011-cms-propio-por-bloques.md) |
| Proyecto generado con solo los módulos necesarios | Nada que mantener que no se use | [0008](docs/adr/0008-boilerplate-modular.md) |

---

## Estructura del repositorio

| Ruta | Qué contiene |
| --- | --- |
| `frontend/site/` | Web Astro: `src/pages` (páginas), `src/layouts`, `src/styles` (tokens y CSS global) |
| `frontend/site/src/components/` | `ui/` (wrappers con props sobre HTML o Ant Design) y un componente por sección (`home/`, `nosotras/`…) |
| `frontend/site/src/islands/` | Islas React (formularios); todas se montan dentro de `IslandRoot` |
| `frontend/shared/` | `@repo/shared`: núcleo (tema, i18n, providers, errores) y un punto de entrada por módulo |
| `backend/app/core/` | Configuración, errores, middleware, logs, rate limit, observabilidad |
| `backend/app/modules/` | Un dominio por carpeta (`schemas`, `repository`, `service`, `router`); se registran solos |
| `backend/app/integrations/` | Cliente HTTP común y conectores externos |
| `backend/tests/` | pytest con repositorios en memoria y tokens de prueba |
| `supabase/migrations/` | Migraciones SQL con timestamp |
| `supabase/tests/database/` | Tests de RLS con pgTAP |
| `docs/` | ADRs, runbooks y checklist de seguridad |
| `scripts/` | `check-env` (y `seed-users` con auth) |
| `.github/` | CI, despliegues, Dependabot y plantillas |
| `.agents/skills/` | Skills para agentes de IA |
| `boilerplate.json` | Módulos del boilerplate que usa este proyecto |

---

## Empezar en local

Requisitos: Node.js 24 LTS (`.nvmrc`; mínimo 22.23.4) y npm.
Para la API, [uv](https://docs.astral.sh/uv/) (instala Python 3.12 automáticamente).
Para la base de datos local, Docker.
Opcional: [gitleaks](https://github.com/gitleaks/gitleaks) para escanear secretos en cada commit.

```bash
npm install                      # dependencias y hooks de git
cp .env.example .env
```

```bash
uv sync --directory backend      # dependencias de la API
```

```bash
npm run db:start                 # Postgres, Auth, Storage y Studio en Docker
npm run db:status                # copia las claves a .env (SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY…)
```

```bash
npm run dev                      # web (4321) y API (8000) a la vez
npm run dev:all                  # lo mismo, arrancando antes Supabase en Docker
```

| URL | Qué es |
| --- | --- |
| http://localhost:4321 | Web (Astro) |
| http://localhost:8000/docs | Documentación interactiva de la API (solo fuera de producción) |
| http://127.0.0.1:54323 | Supabase Studio |
| http://127.0.0.1:54324 | Bandeja de correo local (emails de Auth) |

---

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Arranca todo con recarga en caliente |
| `npm run check` | Todo lo que corre CI en local (salvo BD y E2E) |
| `npm run lint` / `lint:fix` | Biome: lint y formato |
| `npm run typecheck` | TypeScript estricto |
| `npm run test` | Vitest |
| `npm run build` | Build de producción del frontend |
| `npm run knip` | Ficheros, exports y dependencias sin uso |
| `npm run check:env` | `.env.example` al día y sin secretos |
| `npm run api:lint` / `api:typecheck` / `api:test` | ruff · mypy · pytest |
| `npm run db:start` / `db:stop` / `db:status` | Supabase local |
| `npm run db:new -- <nombre>` | Nueva migración con timestamp |
| `npm run db:reset` | Aplica todas las migraciones desde cero + seed |
| `npm run db:lint` / `db:test` | Lint del esquema · tests de RLS (pgTAP) |
| `npm run db:types` | Regenera `frontend/shared/src/types/database.ts` |
| `npm run cms:superadmin -- <correo>` | Da acceso de superadmin al CMS (`/admin/`) |

---

## Variables de entorno

Un único `.env` en la raíz sirve para todo el monorepo. La lista completa y comentada está en
[`.env.example`](.env.example); CI comprueba que está al día y que no contiene secretos.

| Variable | Dónde | Notas |
| --- | --- | --- |
| `ENVIRONMENT` | API | `local`, `test`, `staging` o `production`. Fuera de local se exige https |
| `CORS_ORIGINS` | API | Separados por comas. `*` está prohibido |
| `RATE_LIMIT_DEFAULT`, `RATE_LIMIT_STORAGE_URI` | API | Límite global por IP; Redis si hay varias instancias |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | API y scripts | La service role key salta RLS: nunca en el frontend |
| `PUBLIC_*` | Frontend | Acaban en el navegador: nunca pongas secretos |

---

## Backend

Cada dominio vive en `backend/app/modules/<dominio>/` y se registra solo (no hay que tocar
`main.py`):

| Fichero | Responsabilidad |
| --- | --- |
| `schemas.py` | Esquemas Pydantic. Entrada con `extra="forbid"` y límites; salida tipada |
| `repository.py` | `Protocol` + implementación. **Única pieza que conoce la BD** |
| `service.py` | Reglas de negocio, permisos por ámbito, auditoría |
| `router.py` | HTTP: rutas y dependencias |

Piezas del núcleo listas para usar:

- **Errores**: lanza `NotFoundError`, `ForbiddenError`… La respuesta siempre es
  `{"error": {"code", "message", "request_id"}}` y nunca filtra detalles internos.
- **Rate limiting**: global por IP y `rate_limit("5/minute")` por endpoint.
- **Integraciones**: `request_with_retry` con timeouts y backoff (skill `new-integration`).
- **Endpoints**: `/health` (vivo) y `/health/ready` (dependencias accesibles).

---

## Base de datos

- **Migraciones** con Supabase CLI en `supabase/migrations/` (timestamp). Nunca se editan una
  vez fusionadas. CI las aplica desde cero en cada PR.
- **RLS en todas las tablas** con denegación por defecto, políticas por operación y helpers en
  el esquema `private`: `private.has_role('admin')`, `private.has_scope('…')`. Un test genérico
  falla si alguna tabla de `public` no tiene RLS.
- **Tests de RLS** con pgTAP en `supabase/tests/database/` (`npm run db:test`).
- **Tipos generados** para el frontend (`npm run db:types`); CI falla si están desactualizados.
- **Catálogos** como `enum` de Postgres: una sola fuente para BD, API y frontend.
- **Backups**: PITR de Supabase en producción + copia externa ([runbook](docs/runbooks/backup-restore.md)).
- **Portabilidad**: SQL estándar y acceso a datos solo desde repositorios (ADR 0001).

---

## Frontend

- **Web (Astro)**: páginas `.astro` que se sirven como HTML estático desde la CDN.
- **Islas**: solo formularios y zonas realmente interactivas, con `client:only="react"` y dentro de `IslandRoot`; el resto de la web son componentes `.astro` puros (ADR 0010). Como Supabase, la sesión y el QueryClient son singletons, las islas comparten estado sin copiar el token a mano.
- **Estilos**: tokens en `frontend/site/src/styles/tokens.css`, los mismos que el tema de Ant Design (`frontend/shared/src/theme.ts`); `<style>` con ámbito en `.astro` y CSS Modules en React.
- **Textos**: i18n con claves tipadas, un JSON por módulo en `frontend/shared/src/i18n/locales/<idioma>/`.

`@repo/shared` tiene un punto de entrada por módulo:

| Import | Qué ofrece |
| --- | --- |
| `@repo/shared` | `AppProviders` (errores, Ant Design, i18n…), `ErrorBoundary`, `getEnv`, `i18n`, `theme` |
| `@repo/shared/supabase` | `getSupabase()` y los tipos de la BD |
| `@repo/shared/api` | `api` y `ApiError`: token de la sesión, reintentos en GET y errores normalizados |
| `@repo/shared/data` | `queryClient` y `queryKeys` de React Query |

---

## Seguridad

| Área | Medida |
| --- | --- |
| Base de datos | RLS en todas las tablas, comprobado por un test |
| Entrada | Pydantic con `extra="forbid"` y límites |
| Errores | Respuesta genérica con `request_id`; el detalle va a los logs |
| Cabeceras (API) | CSP `default-src 'none'`, `nosniff`, `DENY`, `no-store`, HSTS fuera de local |
| Cabeceras (web) | CSP y cabeceras de seguridad en `vercel.json` |
| CORS | Orígenes explícitos, nunca `*`, solo https fuera de local |
| Rate limiting | Global por IP + por endpoint |
| Secretos | Solo en variables de entorno; gitleaks en pre-commit y CI |
| Dependencias | `npm audit`, Semgrep y Dependabot (con 7 días de espera) en CI |
| Dependencias (API) | `pip-audit`; uv espera 7 días antes de usar versiones nuevas |
| Contenedor | Imagen multi-stage, usuario sin privilegios |
| RGPD | Checklist en [docs/security-checklist.md](docs/security-checklist.md) |

Antes de fusionar cambios sensibles, usa la skill `security-review`.

---

## Calidad y hooks de git

| Herramienta | Qué comprueba |
| --- | --- |
| Biome | Lint y formato de JS/TS, JSON y CSS |
| TypeScript estricto | Tipos de todo el código JS/TS (`astro check` en la web) |
| knip | Ficheros, exports y dependencias sin uso |
| Vitest + Testing Library | Tests de componentes y lógica del frontend |
| ruff · mypy | Lint (incluye reglas de seguridad), formato y tipos de la API |
| pytest · deptry | Tests de la API · dependencias Python sin uso |
| pgTAP · `supabase db lint` | Políticas RLS y esquema |

Hooks (Husky), que se instalan solos con `npm install`:

- **pre-commit**: lint-staged (Biome; ruff en `.py`) y gitleaks si está instalado.
- **commit-msg**: commitlint con Conventional Commits.
- **pre-push**: typecheck y tests.

---

## CI/CD y despliegue

| Workflow | Cuándo | Qué hace |
| --- | --- | --- |
| `ci.yml` | Cada PR y push a `main` | Calidad, tests, build y seguridad (y backend, BD y E2E según los módulos) |
| `bootstrap.yml` · Finalizar proyecto | Primer push a `main` o manual | Lockfiles, formato y tipos de la BD; adelanta `development` y relanza el CI |
| `deploy-db.yml` | Push a `development`/`main` con migraciones | `supabase db push` al entorno (si `DEPLOY_DB_ENABLED=true`) |
| `deploy-api.yml` | Push a `development`/`main` con cambios en `backend/` | Imagen en GHCR + deploy hook del host (si `DEPLOY_API_ENABLED=true`) |
| Dependabot | Semanal | Actualizaciones agrupadas contra `development` |

Ramas: trabajo en `<nº-issue>-<slug>` → PR a `development` (staging) → PR de release a `main`
(producción).
El frontend se despliega con la integración Git de Vercel (Root Directory `frontend/site` o `frontend/app`).
Paso a paso en [docs/runbooks/deploy.md](docs/runbooks/deploy.md).

---

## Agentes de IA

- **`AGENTS.md`** (raíz y uno por carpeta) con comandos, estructura y reglas. `CLAUDE.md` solo
  lo importa, para no duplicar.
- **Skills** en `.agents/skills/` (`.claude/skills` enlaza ahí):

  | Skill | Para qué |
  | --- | --- |
  | `new-module` | Dominio completo: migración con RLS, API, UI y tests |
  | `new-migration` | Migración, tipos regenerados y test de RLS |
  | `new-integration` | Conector externo con reintentos, webhooks firmados y modo fake |
  | `security-review` | Revisión contra la checklist de seguridad y RGPD |
  | `release` | PR de `development` a `main` con changelog |

- **`.mcp.json`** con el servidor MCP de Supabase en modo solo lectura (credenciales desde el entorno).

---

## Convenciones

- **Ramas**: `main` = producción, `development` = integración, `<nº-issue>-<slug>` para trabajo.
- **Commits**: Conventional Commits (`feat:`, `fix:`, `refactor:`, `chore:`…), en español.
- **PR**: plantilla con checklist, `Closes #<nº>`, squash merge y borrado de la rama.
- **Decisiones**: ADR corto en `docs/adr/`. **Planes**: `docs/plans/`, se borran al cerrarse.
- **Código**: tablas y columnas en inglés `snake_case`; textos de UI en i18n.

---

## Problemas frecuentes

| Síntoma | Causa y solución |
| --- | --- |
| `Falta la variable de entorno PUBLIC_…` | No existe `.env` en la raíz o falta la variable: `cp .env.example .env` |
| Error de CORS desde el front | Añade el origen a `CORS_ORIGINS` (sin barra final) |
| CI: «Tipos de BD desactualizados» | `npm run db:types` y commitea el fichero |
| CI: los jobs aparecen como omitidos | El proyecto está recién generado: espera a que termine «Finalizar proyecto» |
| Los hooks no se ejecutan | `npm install` en la raíz (instala Husky); en CI se desactivan a propósito |
| `uv: command not found` | Instala uv: https://docs.astral.sh/uv/getting-started/installation/ |

---

Licencia [MIT](LICENSE) · Zahora Lab
