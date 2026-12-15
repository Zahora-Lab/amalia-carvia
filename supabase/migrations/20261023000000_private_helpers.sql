-- =====================================================================
-- Base: helpers de autorización en un esquema privado.
-- Convenciones: tablas y columnas en inglés y snake_case, RLS SIEMPRE
-- activado y denegación por defecto. Ver supabase/AGENTS.md.
-- =====================================================================

-- Esquema privado: helpers que no expone la API REST.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;

-- ---------------------------------------------------------------------
-- Rol y ámbitos desde el JWT (app_metadata, no editable por el usuario)
-- ---------------------------------------------------------------------
create or replace function private.jwt_role()
returns text
language sql
stable
set search_path = ''
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', 'user')
$$;

create or replace function private.has_role(variadic roles text[])
returns boolean
language sql
stable
set search_path = ''
as $$
  select private.jwt_role() = 'superadmin' or private.jwt_role() = any (roles)
$$;

create or replace function private.has_scope(scope text)
returns boolean
language sql
stable
set search_path = ''
as $$
  select private.jwt_role() = 'superadmin'
    or coalesce((auth.jwt() -> 'app_metadata' -> 'scopes') ? scope, false)
$$;

grant execute on function private.jwt_role() to anon, authenticated, service_role;
grant execute on function private.has_role(text[]) to anon, authenticated, service_role;
grant execute on function private.has_scope(text) to anon, authenticated, service_role;

-- updated_at automático
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

grant execute on function private.set_updated_at() to authenticated, service_role;
