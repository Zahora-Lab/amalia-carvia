# Runbook · Primer despliegue de un proyecto

## GitHub

1. Crea el repositorio y sube las dos ramas en el mismo push:
   `git push -u origin main development`. Si el proyecto tiene `.boilerplate/pending`, el
   workflow «Finalizar proyecto» completa lockfiles, formato y tipos en `main`, adelanta
   `development` y relanza el CI.
2. Protege `main` y `development`: PR obligatorio, CI en verde y una revisión.

## Frontend (Vercel)

1. Un proyecto de Vercel por frontend, con Root Directory `frontend/site` o `frontend/app`.
3. Edita la CSP de `vercel.json` con los dominios reales (API, Supabase, Sentry).
4. Production Branch: `main`. Las previews salen de cada PR.
