-- Toda tabla del esquema public debe tener RLS activado (denegación por defecto).
-- Este test no cambia nunca: protege cualquier tabla que se añada en el futuro.
begin;
create extension if not exists pgtap with schema extensions;

select plan(1);

select is_empty(
  $$select c.relname
      from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public'
       and c.relkind in ('r', 'p')
       and not c.relrowsecurity$$,
  'Todas las tablas de public tienen RLS activado'
);

select * from finish();
rollback;
