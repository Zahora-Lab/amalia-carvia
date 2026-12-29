-- Tests de RLS del CMS: solo los admins con la cuenta en vigor escriben; el público solo lee
-- lo publicado a través de `published_content()`.
begin;
create extension if not exists pgtap with schema extensions;

select plan(16);

insert into auth.users (id, email, aud, role, raw_app_meta_data)
values
  ('11111111-1111-1111-1111-111111111111', 'ana@test.local', 'authenticated', 'authenticated', '{"role": "user"}'),
  ('33333333-3333-3333-3333-333333333333', 'admin@test.local', 'authenticated', 'authenticated', '{"role": "admin"}'),
  ('44444444-4444-4444-4444-444444444444', 'ex@test.local', 'authenticated', 'authenticated', '{"role": "user"}');

-- ----------------------------------------------------------- admin
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"sub": "33333333-3333-3333-3333-333333333333", "role": "authenticated", "app_metadata": {"role": "admin"}}',
  true
);

select lives_ok(
  $$insert into public.cms_blocks (id, content, updated_by)
    values ('home.news',
            '{"title": "Noticias", "items": [{"id": "a"}, {"id": "b", "hidden": true}, {"id": "c", "hidden": false}]}',
            '33333333-3333-3333-3333-333333333333')$$,
  'Un admin guarda un bloque'
);

select lives_ok(
  $$insert into public.cms_blocks (id, content, hidden, updated_by)
    values ('home.quote', '{"text": "Borrador"}', true, '33333333-3333-3333-3333-333333333333')$$,
  'Un admin guarda un bloque oculto'
);

select isnt_empty(
  $$update public.cms_blocks set version = 2 where id = 'home.news' returning id$$,
  'Un admin edita un bloque'
);

select throws_ok(
  $$update public.cms_blocks set updated_by = '11111111-1111-1111-1111-111111111111' where id = 'home.news'$$,
  '42501',
  null,
  'Un admin no puede firmar cambios a nombre de otra persona'
);

select throws_ok(
  $$delete from public.cms_blocks$$,
  '42501',
  null,
  'Los bloques no se borran'
);

select lives_ok(
  $$insert into storage.objects (bucket_id, name) values ('cms', 'foto.webp')$$,
  'Un admin sube archivos al bucket del CMS'
);

-- ----------------------------------------------------------- usuaria sin permiso
select set_config(
  'request.jwt.claims',
  '{"sub": "11111111-1111-1111-1111-111111111111", "role": "authenticated", "app_metadata": {"role": "user"}}',
  true
);

select is_empty('select * from public.cms_blocks', 'Una usuaria sin permiso no lee los bloques');

select throws_ok(
  $$insert into public.cms_blocks (id, content, updated_by)
    values ('home.hero', '{}', '11111111-1111-1111-1111-111111111111')$$,
  '42501',
  null,
  'Una usuaria sin permiso no crea bloques'
);

select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('cms', 'intrusa.webp')$$,
  '42501',
  null,
  'Una usuaria sin permiso no sube archivos'
);

-- ------------------------------------- permiso retirado con el token aún vigente
select set_config(
  'request.jwt.claims',
  '{"sub": "44444444-4444-4444-4444-444444444444", "role": "authenticated", "app_metadata": {"role": "admin"}}',
  true
);

select is_empty(
  $$update public.cms_blocks set version = 9, updated_by = '44444444-4444-4444-4444-444444444444' returning id$$,
  'Quien ya no es admin no edita aunque su token diga lo contrario'
);

select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('cms', 'ex.webp')$$,
  '42501',
  null,
  'Quien ya no es admin no sube archivos'
);

-- ----------------------------------------------------------- anónimo
set local role anon;
select set_config('request.jwt.claims', '{"role": "anon"}', true);

select throws_ok(
  'select * from public.cms_blocks',
  '42501',
  null,
  'El público no lee la tabla'
);

select is(
  (select content from public.published_content() where id = 'home.news'),
  '{"title": "Noticias", "items": [{"id": "a"}, {"id": "c", "hidden": false}]}'::jsonb,
  'El contenido publicado no incluye elementos ocultos y conserva el orden'
);

select is(
  (select content from public.published_content() where id = 'home.quote'),
  null,
  'De un bloque oculto no se publica el contenido'
);

select ok(
  (select hidden from public.published_content() where id = 'home.quote'),
  'La web sabe que el bloque está oculto'
);

select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('cms', 'anonima.webp')$$,
  '42501',
  null,
  'El público no sube archivos'
);

select * from finish();
rollback;
