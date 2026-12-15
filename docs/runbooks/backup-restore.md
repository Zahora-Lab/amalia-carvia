# Runbook · Copias de seguridad y restauración

## Qué hay

- **Supabase (plan de pago)**: copias diarias y, con el add-on PITR, restauración a cualquier
  segundo de los últimos días. Actívalo en producción.
- **Copia externa** (recomendada): `pg_dump` cifrado y programado fuera de Supabase, para no
  depender de un único proveedor.

## Copia manual

```bash
supabase db dump --linked -f backup.sql            # esquema
supabase db dump --linked --data-only -f data.sql  # datos
```

Cifra los ficheros antes de guardarlos (`age`, `gpg`) y nunca los subas al repo.

## Restaurar

1. **Error puntual de datos**: restaura con PITR a un proyecto nuevo, extrae lo necesario y
   cópialo al proyecto de producción. No restaures encima de producción salvo desastre.
2. **Desastre**: Dashboard → Database → Backups → Restore (o PITR al instante previo).
3. Tras restaurar: comprueba `/health/ready`, revisa `supabase migration list` y avisa al equipo.

## Prueba trimestral

Restaura la última copia en el proyecto de staging, arranca la API contra él y verifica que la
app funciona. Anota fecha y resultado aquí.

| Fecha | Quién | Resultado |
| ----- | ----- | --------- |
