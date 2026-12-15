# Checklist de seguridad y RGPD

Se revisa en cada PR que toque datos, auth o integraciones (skill `security-review`).

## Frontend

- [ ] Sin `dangerouslySetInnerHTML` con contenido de usuarios.
- [ ] Variables `PUBLIC_*` sin secretos.
- [ ] CSP de `vercel.json` actualizada con los dominios reales (API, Supabase, Sentry).

## Secretos y dependencias

- [ ] Nada sensible en código, tests, `.env.example` ni historial (gitleaks).
- [ ] `npm audit` y Dependabot sin vulnerabilidades altas abiertas.
- [ ] Claves rotadas si alguna se expuso (`docs/runbooks/rotate-keys.md`).

## RGPD

- [ ] Registro de actividades de tratamiento: qué datos, para qué y con qué base legal.
- [ ] Aviso legal, privacidad y cookies; consentimiento explícito en formularios.
- [ ] Minimización: solo los datos necesarios; nunca emails en vistas públicas.
- [ ] Derechos del interesado: exportar y borrar o anonimizar una cuenta.
- [ ] DPA firmado con Supabase, Vercel, Sentry y el host de la API; región de la UE.
- [ ] 2FA obligatorio para administradores en proyectos con datos de pagos o salud.
