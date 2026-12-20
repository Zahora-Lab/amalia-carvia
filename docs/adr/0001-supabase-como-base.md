# 0001 · Supabase como base, con acceso a datos portable

**Contexto.** Salvida y days2fix usan Supabase (Postgres, Auth, Storage) con buenos resultados.
Algún proyecto podría necesitar en el futuro una base de datos en un servidor propio.

**Decisión.** Supabase es la base por defecto. El backend accede a los datos solo a través de
repositorios (`app/modules/*/repository.py`), las migraciones son SQL estándar de Postgres y se
gestionan con Supabase CLI.

**Consecuencias.** Migrar a un Postgres externo implica reescribir los repositorios (por ejemplo
con SQLAlchemy) y mover a servicios la autorización que hoy cubre RLS; routers, servicios y
frontend no cambian. Auth y Storage seguirían en Supabase o se sustituirían aparte.
