# Supabase

- Migraciones en `migrations/` con timestamp: `npm run db:new -- <nombre>`. **Nunca editar una
  migración ya fusionada.** Aplicar desde cero en local: `npm run db:reset`.
- Toda tabla nueva:
  - `alter table ... enable row level security;` y políticas explícitas por operación
    (`select`, `insert`, `update`, `delete`) con `to authenticated`.
  - Usa `(select auth.uid())` y `(select private.has_role('admin'))` dentro de las políticas
    (envueltos en `select` para que Postgres los evalúe una vez por consulta).
  - `revoke all on public.<tabla> from anon;` salvo que deba ser pública.
  - Índices en las claves foráneas y en las columnas de filtro habituales.
  - `created_at`/`updated_at` (trigger `private.set_updated_at`).
  - Catálogos cerrados como `enum` de Postgres (fuente única de los tipos del frontend).
  - Test en `tests/database/*.test.sql` (pgTAP) que pruebe acceso propio, ajeno y anónimo.
    `rls_enabled.test.sql` ya comprueba que ninguna tabla de `public` se queda sin RLS.
- Helpers en el esquema `private` (no expuesto por la API REST): `private.jwt_role()`,
  `private.has_role(...)`, `private.has_scope(...)`. Las funciones `security definer` llevan
  siempre `set search_path = ''`.
- Datos de ejemplo: `seed.sql` (idempotente).
- SQL estándar de Postgres siempre que se pueda: facilita migrar a un Postgres externo.
