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

3. Authentication (CMS):
   - Sign In / Providers: desactiva «Allow new users to sign up». En Email: contraseña de 10
     caracteres como mínimo, con minúsculas, mayúsculas y números (lo mismo que `config.toml`).
   - URL Configuration: Site URL con el dominio de la web y `https://<dominio>/admin/` en Redirect URLs.
   - Emails → SMTP: configura un proveedor propio (Resend, Brevo…). El correo que trae Supabase es
     solo para pruebas: envía muy pocos mensajes y únicamente a miembros del equipo.
   - Emails → Magic Link: copia el asunto y el texto de `supabase/templates/magic_link.html`.
4. Storage: límite de tamaño por archivo de 50 MB.

## API (Vercel)

1. Importa el repositorio como **segundo proyecto**, `amalia-carvia-api`, con Root Directory
   `backend`. El preset FastAPI, la región (Fráncfort) y la entrada (`app/asgi.py`) ya están en
   `backend/vercel.json` y `backend/pyproject.toml`.
2. Variables de entorno (Production): `ENVIRONMENT=production`, `CORS_ORIGINS=https://<dominio-web>`,
   `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (Sensitive) y, después,
   `SITE_DEPLOY_HOOK_URL` (Sensitive).
3. Si el proyecto tiene otro nombre u otro dominio, cambia la API en la CSP de
   `frontend/site/vercel.json` y en `PUBLIC_API_URL`.
4. Comprueba `/health` y `/health/ready`.

Alternativa sin Vercel: la imagen `ghcr.io/<org>/<repo>-api:<rama>` o `backend/Dockerfile` en
Render, Railway o Fly, con las mismas variables.

## Frontend (Vercel)

1. Un proyecto de Vercel por frontend, con Root Directory `frontend/site` o `frontend/app`.
3. Edita la CSP de `vercel.json` con los dominios reales (API, Supabase, Sentry).
4. Production Branch: `main`. Las previews salen de cada PR.
5. CMS, en este orden:
   1. Con las migraciones aplicadas y la API en marcha, `PUBLIC_CMS_ENABLED=true` en Vercel.
   2. Settings → Git → Deploy Hooks: crea uno para `main` y ponlo en la API como
      `SITE_DEPLOY_HOOK_URL` (en staging, otro para `development`).
   3. Primera superadmin, con las claves de ese proyecto en el entorno:
      `npm run cms:superadmin -- <correo>`. Después, `https://<dominio>/admin/`.
