---
name: security-review
description: Revisa un cambio o PR contra la checklist de seguridad del proyecto (RLS, permisos, validación, secretos, datos personales, cabeceras). Úsala antes de fusionar cambios que toquen auth, datos o integraciones.
---

# Revisión de seguridad

1. Obtén el diff (`git diff development...HEAD` o el PR) y lee `docs/security-checklist.md`.
2. Revisa cada punto que aplique al diff y anota hallazgos con fichero y línea:
   - **BD**: tablas nuevas con RLS, políticas por operación, `revoke ... from anon`, funciones `security definer` con `search_path = ''`, test de pgTAP.
   - **API**: esquemas con `extra="forbid"` y límites, `rate_limit` en endpoints públicos o sensibles.
   - **Cliente `service`**: solo justificado y tras autorizar en código.
   - **Errores y logs**: sin `str(exc)` hacia el cliente, sin datos personales ni tokens en logs.
   - **Secretos**: nada en código, tests, `.env.example` o historial.
   - **Frontend**: sin `dangerouslySetInnerHTML` con datos de usuario, sin tokens en `localStorage` a mano, variables `PUBLIC_` sin secretos, CSP de `vercel.json` actualizada si se añade un dominio externo.
   - **Integraciones**: firmas de webhooks verificadas, idempotencia, timeouts.
   - **RGPD**: datos nuevos con base legal, minimización, retención y borrado.
3. Ejecuta `npm run check` y, si hay dependencias nuevas, `npm audit`.
   Si hay cambios en la BD, también `npm run db:test`.
4. Entrega un informe breve: **bloqueantes**, **recomendaciones** y **OK**. No apruebes con
   bloqueantes abiertos.
