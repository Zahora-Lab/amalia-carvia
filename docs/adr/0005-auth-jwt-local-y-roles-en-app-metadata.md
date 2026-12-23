# 0005 · JWT verificado en local y roles en `app_metadata`

**Contexto.** days2fix validaba el token llamando a Supabase en cada petición; Salvida leía el
rol de una tabla y tenía un modo `DEBUG` que saltaba la verificación de firma.

**Decisión.** La API verifica el JWT en local (JWKS de Supabase con caché, o HS256 con el secreto
heredado). El rol y los ámbitos viven en `app_metadata` (no editable por el usuario) y viajan en
el token. No existe ningún modo que salte la verificación.

**Consecuencias.** Sin llamadas de red ni consultas por petición para autorizar. Un cambio de
rol se aplica cuando el usuario renueva el token (como máximo, `jwt_expiry`).
