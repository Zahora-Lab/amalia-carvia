# Runbook · Primer despliegue de un proyecto

## GitHub

1. Crea el repositorio y sube las dos ramas en el mismo push:
   `git push -u origin main development`. Si el proyecto tiene `.boilerplate/pending`, el
   workflow «Finalizar proyecto» completa lockfiles, formato y tipos en `main`, adelanta
   `development` y relanza el CI.
2. Protege `main` y `development`: PR obligatorio, CI en verde y una revisión.
3. Settings → Environments: `staging` y `production` con:
   - variable `SUPABASE_PROJECT_REF`; secretos `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`;
   - secreto opcional `API_DEPLOY_HOOK_URL` (deploy hook del host de la API).
4. Variables de repositorio para activar los despliegues:
   - `DEPLOY_DB_ENABLED=true`
   - `DEPLOY_API_ENABLED=true`

## Supabase

1. Crea dos proyectos (staging y producción) en una región de la UE.
2. Producción: plan de pago con PITR y 2FA en las cuentas del equipo.

## API

1. Crea el servicio en el host (Render de pago, Railway, Fly…) a partir de la imagen
   `ghcr.io/<org>/<repo>-api:<rama>` o del `backend/Dockerfile`.
2. Variables de entorno: todas las de `.env.example` sin prefijo `PUBLIC_`, con
   `ENVIRONMENT=staging|production` y `CORS_ORIGINS` https.
4. Health check: `/health`. Readiness: `/health/ready`.

## Frontend (Vercel)

1. Un proyecto de Vercel por frontend, con Root Directory `frontend/site` o `frontend/app`.
3. Edita la CSP de `vercel.json` con los dominios reales (API, Supabase, Sentry).
4. Production Branch: `main`. Las previews salen de cada PR.
