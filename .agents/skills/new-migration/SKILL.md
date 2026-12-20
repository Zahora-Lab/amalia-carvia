---
name: new-migration
description: Crea y valida una migración de Supabase con RLS, aplica desde cero en local, regenera los tipos y añade su test de pgTAP. Úsala para cualquier cambio de esquema.
---

# Nueva migración

1. `npm run db:new -- <verbo_objeto>` (p. ej. `create_invoices`, `add_due_date_to_invoices`).
   Crea `supabase/migrations/<timestamp>_<nombre>.sql`. **Nunca edites una migración ya
   fusionada**: si algo estaba mal, otra migración lo corrige.
2. Escribe SQL estándar de Postgres. Para tablas nuevas, sigue `supabase/AGENTS.md`:
   - `enable row level security` y una política por operación `to authenticated`.
   - `(select auth.uid())` y `(select private.has_role('admin'))` en las políticas.
   - `revoke all on public.<tabla> from anon;` salvo que sea pública a propósito.
   - Índices en FKs, `created_at`/`updated_at` con `private.set_updated_at`.
   - Estados cerrados como `enum`.
   - Funciones `security definer` siempre con `set search_path = ''`.
3. Cambios destructivos (borrar o renombrar columnas): hazlos en dos pasos (añadir y migrar
   datos → desplegar el código → borrar en otra migración) y avisa en el PR.
4. Aplica desde cero: `npm run db:reset`. Lint: `npm run db:lint`.
5. Test en `supabase/tests/database/<tema>.test.sql` y `npm run db:test`.
7. Actualiza el backend (repositorio y esquemas) si cambian columnas que usa.

CI vuelve a aplicar todas las migraciones sobre una BD vacía, pasa el lint, los tests de RLS
y comprueba que los tipos generados coinciden con los commiteados.
