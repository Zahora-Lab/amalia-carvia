-- =====================================================================
-- CMS: noticias, agenda y documentación en tablas propias (issue #5).
-- Las columnas editables están descritas en
-- `backend/app/modules/collections/collections.json`.
-- El público (anon) solo lee lo visible, y nunca los documentos internos.
-- =====================================================================

create table public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 300),
  category text not null default '' check (length(category) <= 300),
  published_on date not null,
  author text not null default '' check (length(author) <= 300),
  summary text not null check (length(summary) between 1 and 5000),
  paragraphs text[] not null default '{}' check (cardinality(paragraphs) <= 60),
  media jsonb not null default '[]' check (jsonb_typeof(media) = 'array'),
  featured boolean not null default false,
  hidden boolean not null default false,
  -- Sube en cada guardado: evita que dos personas se pisen los cambios sin saberlo.
  version integer not null default 1 check (version >= 1),
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.news is 'Últimas noticias de la web.';

create table public.agenda_events (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('taller', 'curso', 'evento', 'convocatoria')),
  title text not null check (length(title) between 1 and 300),
  day date not null,
  start_time time not null,
  end_time time,
  location text not null check (length(location) between 1 and 300),
  description text not null default '' check (length(description) <= 5000),
  note text not null default '' check (length(note) <= 300),
  featured boolean not null default false,
  hidden boolean not null default false,
  version integer not null default 1 check (version >= 1),
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.agenda_events is 'Agenda: talleres, cursos, eventos y convocatorias.';

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('acta', 'interno', 'comunicado', 'general')),
  title text not null check (length(title) between 1 and 300),
  description text not null default '' check (length(description) <= 5000),
  reference text not null default '' check (length(reference) <= 300),
  document_date date,
  -- {bucket, path, name, size}
  file jsonb check (file is null or jsonb_typeof(file) = 'object'),
  sections jsonb not null default '[]' check (jsonb_typeof(sections) = 'array'),
  hidden boolean not null default false,
  version integer not null default 1 check (version >= 1),
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- El archivo de un documento interno solo puede estar en el bucket privado, y al revés.
  constraint documents_file_bucket check (
    file is null
    or coalesce(file ->> 'bucket', '')
       = case when type = 'interno' then 'cms-private' else 'cms' end
  )
);
comment on table public.documents is
  'Documentación. Los de tipo «interno» solo los ven las admins.';

create index news_published_on_idx on public.news (published_on desc);
create index agenda_events_day_idx on public.agenda_events (day, start_time);
create index documents_date_idx on public.documents (document_date desc);
create index news_updated_by_idx on public.news (updated_by);
create index agenda_events_updated_by_idx on public.agenda_events (updated_by);
create index documents_updated_by_idx on public.documents (updated_by);

create trigger news_set_updated_at
  before update on public.news
  for each row execute function private.set_updated_at();
create trigger agenda_events_set_updated_at
  before update on public.agenda_events
  for each row execute function private.set_updated_at();
create trigger documents_set_updated_at
  before update on public.documents
  for each row execute function private.set_updated_at();

alter table public.news enable row level security;
alter table public.agenda_events enable row level security;
alter table public.documents enable row level security;

-- ------------------------------------------------------------- público
create policy "news: el público lee lo visible"
  on public.news for select to anon using (not hidden);
create policy "agenda_events: el público lee lo visible"
  on public.agenda_events for select to anon using (not hidden);
create policy "documents: el público lee lo visible y no interno"
  on public.documents for select to anon using (not hidden and type <> 'interno');

-- Solo las columnas que pinta la web, y `created_at` para ordenar: ni quién editó ni cuándo.
revoke all on public.news, public.agenda_events, public.documents from anon;
grant select (id, title, category, published_on, author, summary, paragraphs, media, featured,
              hidden, created_at)
  on public.news to anon;
grant select (id, type, title, day, start_time, end_time, location, description, note, featured,
              hidden)
  on public.agenda_events to anon;
grant select (id, type, title, description, reference, document_date, file, sections, hidden,
              created_at)
  on public.documents to anon;

-- -------------------------------------------------------------- admins
create policy "news: los admins leen"
  on public.news for select to authenticated
  using ((select private.is_active_admin()));
create policy "news: los admins crean"
  on public.news for insert to authenticated
  with check ((select private.is_active_admin()) and updated_by = (select auth.uid()));
create policy "news: los admins editan"
  on public.news for update to authenticated
  using ((select private.is_active_admin()))
  with check ((select private.is_active_admin()) and updated_by = (select auth.uid()));
create policy "news: los admins borran"
  on public.news for delete to authenticated
  using ((select private.is_active_admin()));

create policy "agenda_events: los admins leen"
  on public.agenda_events for select to authenticated
  using ((select private.is_active_admin()));
create policy "agenda_events: los admins crean"
  on public.agenda_events for insert to authenticated
  with check ((select private.is_active_admin()) and updated_by = (select auth.uid()));
create policy "agenda_events: los admins editan"
  on public.agenda_events for update to authenticated
  using ((select private.is_active_admin()))
  with check ((select private.is_active_admin()) and updated_by = (select auth.uid()));
create policy "agenda_events: los admins borran"
  on public.agenda_events for delete to authenticated
  using ((select private.is_active_admin()));

create policy "documents: los admins leen"
  on public.documents for select to authenticated
  using ((select private.is_active_admin()));
create policy "documents: los admins crean"
  on public.documents for insert to authenticated
  with check ((select private.is_active_admin()) and updated_by = (select auth.uid()));
create policy "documents: los admins editan"
  on public.documents for update to authenticated
  using ((select private.is_active_admin()))
  with check ((select private.is_active_admin()) and updated_by = (select auth.uid()));
create policy "documents: los admins borran"
  on public.documents for delete to authenticated
  using ((select private.is_active_admin()));

-- ------------------------------------------------------------ archivos
-- Bucket privado para los documentos internos: se abren con una dirección firmada que caduca.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'cms-private',
  'cms-private',
  false,
  52428800,
  array[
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

create policy "cms-private: los admins leen archivos"
  on storage.objects for select to authenticated
  using (bucket_id = 'cms-private' and (select private.is_active_admin()));
create policy "cms-private: los admins suben archivos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'cms-private' and (select private.is_active_admin()));

-- Al borrar o sustituir un documento se borra también su archivo.
create policy "cms: los admins borran archivos"
  on storage.objects for delete to authenticated
  using (bucket_id in ('cms', 'cms-private') and (select private.is_active_admin()));
