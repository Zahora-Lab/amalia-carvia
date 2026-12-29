-- Tests de RLS de noticias, agenda y documentación: el público solo lee lo visible y nunca lo
-- interno; solo escriben las admins con la cuenta en vigor.
begin;
create extension if not exists pgtap with schema extensions;

select plan(24);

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
  $$insert into public.news (title, published_on, summary, hidden, updated_by) values
    ('Visible', '2027-01-10', 'r', false, '33333333-3333-3333-3333-333333333333'),
    ('Borrador', '2027-01-11', 'r', true, '33333333-3333-3333-3333-333333333333')$$,
  'Una admin crea noticias'
);
select lives_ok(
  $$insert into public.agenda_events (type, title, day, start_time, location, hidden, updated_by) values
    ('taller', 'Visible', '2027-01-10', '18:00', 'Sede', false, '33333333-3333-3333-3333-333333333333'),
    ('curso', 'Borrador', '2027-01-10', '18:00', 'Sede', true, '33333333-3333-3333-3333-333333333333')$$,
  'Una admin crea eventos'
);
select lives_ok(
  $$insert into public.documents (type, title, file, hidden, updated_by) values
    ('acta', 'Acta', '{"bucket": "cms"}', false, '33333333-3333-3333-3333-333333333333'),
    ('comunicado', 'Borrador', null, true, '33333333-3333-3333-3333-333333333333'),
    ('interno', 'Interno', '{"bucket": "cms-private"}', false, '33333333-3333-3333-3333-333333333333')$$,
  'Una admin crea documentos'
);
select throws_ok(
  $$insert into public.agenda_events (type, title, day, start_time, location, updated_by)
    values ('fiesta', 'x', '2027-01-10', '18:00', 'Sede', '33333333-3333-3333-3333-333333333333')$$,
  '23514', null, 'La agenda solo admite sus subtipos'
);
select throws_ok(
  $$insert into public.documents (type, title, updated_by)
    values ('secreto', 'x', '33333333-3333-3333-3333-333333333333')$$,
  '23514', null, 'La documentación solo admite sus subtipos'
);
select throws_ok(
  $$insert into public.documents (type, title, file, updated_by)
    values ('interno', 'x', '{"bucket": "cms"}', '33333333-3333-3333-3333-333333333333')$$,
  '23514', null, 'Un documento interno no puede tener su archivo en el bucket público'
);
select throws_ok(
  $$update public.documents set type = 'interno' where title = 'Acta'$$,
  '23514', null, 'Pasar un documento a interno obliga a mover su archivo'
);
select throws_ok(
  $$insert into public.news (title, published_on, summary, updated_by)
    values ('x', '2027-01-10', 'r', '11111111-1111-1111-1111-111111111111')$$,
  '42501', null, 'Una admin no firma a nombre de otra persona'
);
select is((select count(*) from public.documents), 3::bigint, 'Una admin ve también los internos');
select lives_ok(
  $$insert into storage.objects (bucket_id, name) values ('cms-private', 'interno.pdf')$$,
  'Una admin sube archivos al bucket privado'
);

-- ------------------------------------- permiso retirado con el token aún vigente
select set_config(
  'request.jwt.claims',
  '{"sub": "44444444-4444-4444-4444-444444444444", "role": "authenticated", "app_metadata": {"role": "admin"}}',
  true
);
select is_empty('select * from public.documents', 'Quien ya no es admin no lee documentos');
select is_empty(
  'delete from public.news returning id', 'Quien ya no es admin no borra noticias'
);
select is_empty(
  $$select * from storage.objects where bucket_id = 'cms-private'$$,
  'Quien ya no es admin no lee archivos internos'
);
select throws_ok(
  $$insert into public.news (title, published_on, summary, updated_by)
    values ('x', '2027-01-10', 'r', '44444444-4444-4444-4444-444444444444')$$,
  '42501', null, 'Quien ya no es admin no crea noticias'
);

-- ----------------------------------------------------------- anónimo
set local role anon;
select set_config('request.jwt.claims', '{"role": "anon"}', true);

select results_eq(
  'select title from public.news', array['Visible'], 'El público no ve noticias ocultas'
);
select results_eq(
  'select title from public.agenda_events', array['Visible'], 'El público no ve eventos ocultos'
);
select results_eq(
  'select title from public.documents', array['Acta'],
  'El público no ve documentos ocultos ni internos'
);
-- Las mismas columnas y orden que pide la API (backend/app/modules/collections/repository.py).
select lives_ok(
  $$select id, title, category, published_on, featured, summary, paragraphs, author, media
      from public.news order by published_on desc nulls last, created_at desc, id$$,
  'El público puede leer las noticias como las pide la API'
);
select lives_ok(
  $$select id, type, title, day, start_time, end_time, location, description, note, featured
      from public.agenda_events order by day desc, start_time desc, id$$,
  'El público puede leer la agenda como la pide la API'
);
select lives_ok(
  $$select id, type, title, document_date, description, reference, file, sections
      from public.documents order by document_date desc nulls last, created_at desc, id$$,
  'El público puede leer los documentos como los pide la API'
);
select throws_ok(
  'select updated_by from public.news', '42501', null, 'El público no sabe quién editó'
);
select throws_ok(
  $$insert into public.news (title, published_on, summary) values ('x', '2027-01-10', 'r')$$,
  '42501', null, 'El público no escribe'
);
select is_empty(
  $$select * from storage.objects where bucket_id = 'cms-private'$$,
  'El público no lee archivos internos'
);
select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('cms-private', 'x.pdf')$$,
  '42501', null, 'El público no sube archivos al bucket privado'
);

select * from finish();
rollback;
