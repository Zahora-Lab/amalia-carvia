---
name: new-module
description: Crea un dominio de negocio completo (tabla con RLS, API, UI con Ant Design y tests) con los patrones del proyecto. Úsala cuando haya que añadir una entidad nueva.
---

# Nuevo módulo de dominio

Aclara antes con la persona: nombre de la entidad (inglés, plural para la tabla), campos y tipos,
quién puede leer, crear, editar y borrar (propietario, rol, ámbito) y si hay estados cerrados.

## 1. Tabla (skill `new-migration`)

```sql
create type public.invoice_status as enum ('draft', 'sent', 'paid');

create table public.invoices (
  id bigint generated always as identity primary key,
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  status public.invoice_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index invoices_owner_id_idx on public.invoices (owner_id);
create trigger invoices_set_updated_at before update on public.invoices
  for each row execute function private.set_updated_at();

alter table public.invoices enable row level security;
create policy "invoices: el propietario o un admin leen" on public.invoices for select
  to authenticated using (owner_id = (select auth.uid()) or (select private.has_role('admin')));
-- … una política por operación (insert / update / delete)
revoke all on public.invoices from anon;
```

Test de RLS en `supabase/tests/database/rls_<tabla>.test.sql` (acceso propio, ajeno, por rol y
Test de RLS en `supabase/tests/database/rls_<tabla>.test.sql` (acceso propio, ajeno, por rol y anónimo) y `npm run db:reset && npm run db:test`.

## 2. API (`backend/app/modules/<dominio>/`)

La carpeta se registra sola en la app si tiene `router.py` con un `router`.

- `schemas.py`: entrada con `model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)`
  y límites (`Field(min_length=1, max_length=200)`); salida con todos los campos.
- `repository.py`: un `Protocol` con las operaciones y una implementación que es la **única**
  que conoce la BD. Usa el cliente del usuario (`UserDbDep`) para que RLS actúe.
- `service.py`: reglas de negocio; lanza `NotFoundError` / `ForbiddenError`.
- `router.py`: endpoints `def`, `Annotated[...]` para las dependencias, `require_role(...)`
  donde toque y `rate_limit("…")` si el endpoint es público o sensible.
- Imports de uno en uno (`force-single-line`).

Tests en `backend/tests/test_<dominio>.py` con un repositorio en memoria (en `tests/fakes.py`):
autenticación, permisos, validación (campos de más → 422), CRUD y 404.

## 4. Comprobar

`npm run check`. Si todo está verde, commit `feat(<dominio>): ...`.

## No hagas

- Escribir datos de negocio desde el frontend directamente en Supabase.
- Usar el cliente `service` para leer o escribir datos de usuarios.
- Dejar el módulo sin tests de RLS.
- Dejar el módulo sin tests de API.
