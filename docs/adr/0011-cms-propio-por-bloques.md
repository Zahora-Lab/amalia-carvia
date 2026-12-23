# 0011 · CMS propio por bloques, con la web estática

**Contexto.** La asociación necesita cambiar textos, fotos, agenda y documentos sin depender de un
desarrollador (issue #5). La web es estática y el contenido estaba en i18n y en `src/data`.

**Decisión.**
- **Bloques.** Cada página se divide en bloques (`home.news`, `nosotras.documents`…). Un único
  catálogo, `backend/app/modules/cms/blocks.json`, define sus campos: lo usan la API para validar,
  el panel para pintar el formulario y la web para los tipos.
- **Datos.** Una fila por bloque en `cms_blocks`, con su contenido en `jsonb` (incluida la lista de
  noticias, eventos…). Un bloque sin fila muestra su contenido inicial (i18n), así que no hay que
  volcar nada al empezar. `version` evita que dos personas se pisen los cambios.
- **Publicación.** Guardar llama al deploy hook del hosting, que regenera la web. El build pide el
  contenido a la API (`PUBLIC_CMS_ENABLED=true`) y falla si no responde: se queda la versión
  anterior en lugar de volver a los textos iniciales.
- **Acceso.** Enlace por correo, sin contraseñas ni registro. Roles `admin` y `superadmin` en
  `app_metadata` (ADR 0005). RLS mira además la cuenta, no solo el token: retirar un acceso impide
  escribir en el acto.
- **API en Vercel**, como segundo proyecto del mismo repositorio (`backend/`): no hace falta otro
  proveedor y los archivos van del navegador a Storage sin pasar por ella. El `Dockerfile` se
  mantiene por si hay que moverla. El rate limit en memoria es por instancia; si hiciera falta un
  límite estricto, Redis (`RATE_LIMIT_STORAGE_URI`).
- **Panel** en `/admin/` como isla React. Es la excepción a «nunca una página entera» (ADR 0010):
  es una herramienta interna, no contenido, y las páginas públicas no cargan nada de ella.
- **Sin HTML en los contenidos**: texto escapado y, donde hace falta, `**negrita**`.

**Consecuencias.** Añadir un campo es añadirlo al catálogo, a su texto inicial, a su etiqueta y a la
sección que lo pinta; los tests avisan si falta algo. Los cambios tardan lo que tarde el despliegue.
Los archivos que se dejan de usar siguen en Storage. Quedan fuera el aviso del 016 (fijo a
propósito), los textos legales, el pie y el formulario de alta. El formulario de contacto sigue sin
enviar nada: el CMS solo cambia sus textos y motivos.
