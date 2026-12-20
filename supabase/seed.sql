-- Datos iniciales para desarrollo local (se aplican con `npm run db:reset`).
-- Deben ser idempotentes (ON CONFLICT DO NOTHING) y nunca contener datos reales.
--
-- Los usuarios demo (superadmin, admin y user) se crean con `npm run db:seed-users`,
-- que usa la API de administración de Supabase Auth y crea también notas de ejemplo.

select 1;
