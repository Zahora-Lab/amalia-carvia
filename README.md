# amalia-carvia

Proyecto creado con el [boilerplate de Zahora Lab](https://github.com/Zahora-Lab/boiler_plate). Módulos: `astro` (ver `boilerplate.json`).

## Stack

| Capa | Tecnología |
| --- | --- |
| Web | Astro 7, páginas estáticas con SEO |
| Calidad | Biome · knip · TypeScript estricto |
| Git | Husky + lint-staged + commitlint (Conventional Commits) |
| CI/CD | GitHub Actions |
| Despliegue | Vercel (frontend) |
| Agentes de IA | `AGENTS.md` + `.agents/skills` (enlazado en `.claude/skills`) |

## Índice

1. [Arquitectura](#arquitectura)
2. [Estructura del repositorio](#estructura-del-repositorio)
3. [Empezar en local](#empezar-en-local)
4. [Comandos](#comandos)
8. [Frontend](#frontend)
9. [Seguridad](#seguridad)
10. [Calidad y hooks de git](#calidad-y-hooks-de-git)
11. [CI/CD y despliegue](#cicd-y-despliegue)
12. [Agentes de IA](#agentes-de-ia)
13. [Convenciones](#convenciones)
14. [Problemas frecuentes](#problemas-frecuentes)

---

## Arquitectura

```mermaid
flowchart LR
  subgraph NAV["Navegador"]
    SITE["Web Astro<br/>HTML estático"]
  end
  CDN["Vercel<br/>CDN + cabeceras de seguridad"]
  CDN --> SITE
```

### Decisiones clave

| Decisión | Por qué | ADR |
| --- | --- | --- |
| Astro para webs y SPA para apps, con código compartido | Cada tipo de proyecto con la herramienta adecuada | [0003](docs/adr/0003-dos-variantes-de-frontend.md) |
| Biome + Husky + Conventional Commits | Una herramienta rápida y hooks desde el día 1 | [0007](docs/adr/0007-biome-y-husky.md) |
| Proyecto generado con solo los módulos necesarios | Nada que mantener que no se use | [0008](docs/adr/0008-boilerplate-modular.md) |

---

## Estructura del repositorio

| Ruta | Qué contiene |
| --- | --- |
| `frontend/site/` | Web Astro: `src/pages` (páginas), `src/layouts`, `src/styles` |
| `docs/` | ADRs, runbooks y checklist de seguridad |
| `scripts/` | `check-env` (y `seed-users` con auth) |
| `.github/` | CI, despliegues, Dependabot y plantillas |
| `.agents/skills/` | Skills para agentes de IA |
| `boilerplate.json` | Módulos del boilerplate que usa este proyecto |

---

## Empezar en local

Requisitos: Node.js 24 LTS (`.nvmrc`; mínimo 22.23.4) y npm.
Opcional: [gitleaks](https://github.com/gitleaks/gitleaks) para escanear secretos en cada commit.

```bash
npm install                      # dependencias y hooks de git
cp .env.example .env
```

```bash
npm run dev
```

| URL | Qué es |
| --- | --- |
| http://localhost:4321 | Web (Astro) |

---

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Arranca todo con recarga en caliente |
| `npm run check` | Todo lo que corre CI en local (salvo BD y E2E) |
| `npm run lint` / `lint:fix` | Biome: lint y formato |
| `npm run typecheck` | TypeScript estricto |
| `npm run build` | Build de producción del frontend |
| `npm run knip` | Ficheros, exports y dependencias sin uso |
| `npm run check:env` | `.env.example` al día y sin secretos |

---

## Frontend

- **Web (Astro)**: páginas `.astro` que se sirven como HTML estático desde la CDN.

---

## Seguridad

| Área | Medida |
| --- | --- |
| Cabeceras (web) | CSP y cabeceras de seguridad en `vercel.json` |
| Secretos | Solo en variables de entorno; gitleaks en pre-commit y CI |
| Dependencias | `npm audit`, Semgrep y Dependabot (con 7 días de espera) en CI |
| RGPD | Checklist en [docs/security-checklist.md](docs/security-checklist.md) |

Antes de fusionar cambios sensibles, usa la skill `security-review`.

---

## Calidad y hooks de git

| Herramienta | Qué comprueba |
| --- | --- |
| Biome | Lint y formato de JS/TS, JSON y CSS |
| TypeScript estricto | Tipos de todo el código JS/TS (`astro check` en la web) |
| knip | Ficheros, exports y dependencias sin uso |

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
  | `security-review` | Revisión contra la checklist de seguridad y RGPD |
  | `release` | PR de `development` a `main` con changelog |

- **Diseño en Google Stitch (MCP)**: `.mcp.json` registra el servidor remoto de Stitch
  (`https://stitch.googleapis.com/mcp`). La clave **no** va en el repo: se lee de la variable
  de entorno `STITCH_API_KEY`. Créala en Stitch (ajustes → API key) y expórtala en tu shell
  antes de abrir Claude Code:

  ```bash
  export STITCH_API_KEY="tu-clave"   # en ~/.zshrc o ~/.bashrc
  claude                             # acepta el servidor «stitch» la primera vez; compruébalo con /mcp
  ```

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
| CI: los jobs aparecen como omitidos | El proyecto está recién generado: espera a que termine «Finalizar proyecto» |
| Los hooks no se ejecutan | `npm install` en la raíz (instala Husky); en CI se desactivan a propósito |

---

Licencia [MIT](LICENSE) · Zahora Lab
