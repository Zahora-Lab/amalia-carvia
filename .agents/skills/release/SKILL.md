---
name: release
description: Prepara una release de development a main con changelog desde Conventional Commits y checklist de despliegue. Úsala cuando haya que pasar a producción.
---

# Release a producción

1. `git fetch origin && git log --oneline origin/main..origin/development`.
2. Comprueba que el CI de `development` está en verde y que staging funciona.
3. Genera el changelog agrupando los commits por tipo (`feat`, `fix`, `perf`, `refactor`,
   `chore`…). Destaca cambios que rompen algo (`!` o `BREAKING CHANGE`) y migraciones nuevas
   (`git diff --name-only origin/main..origin/development -- supabase/migrations`).
4. Abre el PR `development` → `main` con título `release: <fecha>` y el cuerpo:
   - Changelog.
   - Migraciones incluidas y si alguna es destructiva o lenta.
   - Variables de entorno nuevas (comparar `.env.example`) que hay que dar de alta en producción.
   - Plan de vuelta atrás (redeploy de la versión anterior; PITR para la BD).
5. Tras fusionar: `deploy-db.yml` aplica migraciones y `deploy-api.yml` publica la API; Vercel
   despliega el frontend desde `main`. Verifica `/health/ready` y Sentry.
