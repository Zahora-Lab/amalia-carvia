-- =====================================================================
-- CMS (issue #5): contenido editable de la web, un registro por bloque.
-- El catálogo de bloques y sus campos está en
-- `backend/app/modules/cms/blocks.json`; aquí solo se guarda el contenido.
-- Un bloque sin fila muestra su texto inicial (i18n de la web).
-- =====================================================================

-- ¿Sigue siendo admin ahora mismo? Mira la cuenta y no solo el JWT: así, al quitar el
-- permiso, deja de poder escribir en el acto aunque su token aún no haya caducado.
create or replace function private.is_active_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
      from auth.users u
     where u.id = auth.uid()
       and u.raw_app_meta_data ->> 'role' in ('admin', 'superadmin')
  )
$$;

revoke all on function private.is_active_admin() from public;
grant execute on function private.is_active_admin() to authenticated;

create table public.cms_blocks (
  id text primary key check (id ~ '^[a-z]+\.[a-z]+$'),
  content jsonb not null
    check (jsonb_typeof(content) = 'object' and octet_length(content::text) <= 1000000),
  hidden boolean not null default false,
  -- Sube en cada guardado: evita que dos personas se pisen los cambios sin saberlo.
  version integer not null default 1 check (version >= 1),
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.cms_blocks is 'Contenido de la web editado desde el CMS (/admin).';

create index cms_blocks_updated_by_idx on public.cms_blocks (updated_by);

create trigger cms_blocks_set_updated_at
  before update on public.cms_blocks
  for each row execute function private.set_updated_at();

alter table public.cms_blocks enable row level security;

create policy "cms_blocks: los admins leen"
  on public.cms_blocks for select
  to authenticated
  using ((select private.is_active_admin()));

create policy "cms_blocks: los admins crean"
  on public.cms_blocks for insert
  to authenticated
  with check ((select private.is_active_admin()) and updated_by = (select auth.uid()));

create policy "cms_blocks: los admins editan"
  on public.cms_blocks for update
  to authenticated
  using ((select private.is_active_admin()))
  with check ((select private.is_active_admin()) and updated_by = (select auth.uid()));

-- Sin política de borrado: los bloques se ocultan, no se borran.
revoke all on public.cms_blocks from anon;
revoke delete, truncate on public.cms_blocks from authenticated;

-- Lo único que puede leer el público: sin bloques ni elementos ocultos.
create or replace function public.published_content()
returns table (id text, hidden boolean, content jsonb)
language sql
stable
security definer
set search_path = ''
as $$
  select
    b.id,
    b.hidden,
    case
      when b.hidden then null
      when jsonb_typeof(b.content -> 'items') = 'array' then
        jsonb_set(
          b.content,
          '{items}',
          coalesce(
            (
              select jsonb_agg(item.value order by item.position)
                from jsonb_array_elements(b.content -> 'items')
                     with ordinality as item (value, position)
               where item.value -> 'hidden' is distinct from 'true'::jsonb
            ),
            '[]'::jsonb
          )
        )
      else b.content
    end
  from public.cms_blocks b
$$;

revoke all on function public.published_content() from public;
grant execute on function public.published_content() to anon, authenticated, service_role;

-- ---------------------------------------------------------------------
-- Archivos (fotos, vídeos y documentos). El bucket es público: todo lo que se sube es
-- para la web. Sin SVG ni HTML, que podrían ejecutar código.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cms',
  'cms',
  true,
  52428800,
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif',
    'video/mp4', 'video/webm',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.oasis.opendocument.text',
    'application/vnd.oasis.opendocument.spreadsheet'
  ]
)
on conflict (id) do nothing;

create policy "cms: los admins listan archivos"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'cms' and (select private.is_active_admin()));

create policy "cms: los admins suben archivos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'cms' and (select private.is_active_admin()));
