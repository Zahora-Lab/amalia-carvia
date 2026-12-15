# Checklist de seguridad y RGPD

Se revisa en cada PR que toque datos, auth o integraciones (skill `security-review`).

## Base de datos

- [ ] RLS activado en todas las tablas, con políticas por operación y test de pgTAP.
- [ ] `revoke all ... from anon` salvo tablas públicas a propósito.
- [ ] Funciones `security definer` con `set search_path = ''` y permisos de ejecución mínimos.
- [ ] Sin datos personales en tablas públicas o vistas expuestas.
- [ ] Columnas especialmente sensibles (DNI, salud) cifradas (pgsodium / Vault) si aplica.

## API

- [ ] Esquemas de entrada con `extra="forbid"` y límites de tamaño.
- [ ] El cliente `service` solo tras autorizar en código, nunca en rutas públicas.
- [ ] `rate_limit` en endpoints públicos o sensibles.
- [ ] Errores con `AppError`; nunca `str(exc)` al cliente.
- [ ] Logs sin datos personales, tokens ni cuerpos de petición.

## Frontend

- [ ] Sin `dangerouslySetInnerHTML` con contenido de usuarios.
- [ ] Variables `PUBLIC_*` sin secretos.
- [ ] CSP de `vercel.json` actualizada con los dominios reales (API, Supabase, Sentry).

## Integraciones

- [ ] Firmas de webhooks verificadas e idempotencia por id de evento.
- [ ] Timeouts y reintentos solo en operaciones idempotentes.
- [ ] Credenciales en variables de entorno y modo fake en local y tests.

## Secretos y dependencias

- [ ] Nada sensible en código, tests, `.env.example` ni historial (gitleaks).
- [ ] `npm audit` y Dependabot sin vulnerabilidades altas abiertas.
- [ ] `pip-audit` sin vulnerabilidades altas abiertas.
- [ ] Claves rotadas si alguna se expuso (`docs/runbooks/rotate-keys.md`).

## RGPD

- [ ] Registro de actividades de tratamiento: qué datos, para qué y con qué base legal.
- [ ] Aviso legal, privacidad y cookies; consentimiento explícito en formularios.
- [ ] Minimización: solo los datos necesarios; nunca emails en vistas públicas.
- [ ] Derechos del interesado: exportar y borrar o anonimizar una cuenta.
- [ ] Retención definida por tabla y job que purgue lo caducado (como `purge_audit_log`).
- [ ] DPA firmado con Supabase, Vercel, Sentry y el host de la API; región de la UE.
- [ ] 2FA obligatorio para administradores en proyectos con datos de pagos o salud.
