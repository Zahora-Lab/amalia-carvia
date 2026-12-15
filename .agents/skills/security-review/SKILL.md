---
name: security-review
description: Revisa un cambio o PR contra la checklist de seguridad del proyecto (RLS, permisos, validación, secretos, datos personales, cabeceras). Úsala antes de fusionar cambios que toquen auth, datos o integraciones.
---

# Revisión de seguridad

1. Obtén el diff (`git diff development...HEAD` o el PR) y lee `docs/security-checklist.md`.
2. Revisa cada punto que aplique al diff y anota hallazgos con fichero y línea:
   - **Errores y logs**: sin `str(exc)` hacia el cliente, sin datos personales ni tokens en logs.
   - **Secretos**: nada en código, tests, `.env.example` o historial.
   - **Frontend**: sin `dangerouslySetInnerHTML` con datos de usuario, sin tokens en `localStorage` a mano, variables `PUBLIC_` sin secretos, CSP de `vercel.json` actualizada si se añade un dominio externo.
   - **RGPD**: datos nuevos con base legal, minimización, retención y borrado.
3. Ejecuta `npm run check` y, si hay dependencias nuevas, `npm audit`.
4. Entrega un informe breve: **bloqueantes**, **recomendaciones** y **OK**. No apruebes con
   bloqueantes abiertos.
