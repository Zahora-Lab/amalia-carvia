# 0011 · CMS propio por bloques, con la web estática

**Contexto.** La asociación necesita cambiar textos, fotos, agenda y documentos sin depender de un
desarrollador (issue #5). La web es estática y el contenido estaba en i18n y en `src/data`.

**Decisión.**
- **Bloques.** Cada página se divide en bloques (`home.news`, `nosotras.documents`…). Un único
  catálogo, `backend/app/modules/cms/blocks.json`, define sus campos: lo usan la API para validar,
  el panel para pintar el formulario y la web para los tipos.
- **Colecciones.** Lo que crece y tiene fechas o tipos va en su propia tabla, una fila por elemento:
  `news`, `agenda_events` (taller, curso, evento, convocatoria) y `documents` (acta, interno,
  comunicado, general). Sus campos están en `backend/app/modules/collections/collections.json`, con
  los mismos usos que el catálogo de bloques. El bloque de cada sección solo guarda su cabecera.
- **Documentos internos.** Solo los ven las admins, en el panel. RLS no los devuelve al público y su
  archivo está en un bucket privado (`cms-private`), con enlaces firmados que caducan. La base de
  datos impide que un interno tenga el archivo en el bucket público, y al revés: cambiar un documento
  entre interno y público obliga a volver a subirlo y borra el anterior.
- **Datos de los bloques.** Una fila por bloque en `cms_blocks`, con su contenido en `jsonb`. Un
  bloque sin fila muestra su contenido inicial (i18n), así que no hay que volcar nada al empezar.
  `version` evita que dos personas se pisen los cambios, también en las colecciones.
- **Publicación.** Guardar llama al deploy hook del hosting, que regenera la web. El build pide el
  contenido a la API (`PUBLIC_CMS_ENABLED=true`) y falla si no responde: se queda la versión
  anterior en lugar de volver a los textos iniciales.
- **Acceso.** Correo y contraseña, sin registro. La primera vez, o si se olvida, se entra con un
  enlace por correo y se crea la contraseña en el panel. El candado del pie lleva a `/admin/`. Roles `admin` y `superadmin` en
  `app_metadata` (ADR 0005). RLS mira además la cuenta, no solo el token: retirar un acceso impide
  escribir en el acto.
- **API en Vercel**, como segundo proyecto del mismo repositorio (`backend/`): no hace falta otro
  proveedor y los archivos van del navegador a Storage sin pasar por ella. El `Dockerfile` se
  mantiene por si hay que moverla. El rate limit en memoria es por instancia; si hiciera falta un
  límite estricto, Redis (`RATE_LIMIT_STORAGE_URI`).
- **Panel** en `/admin/` como isla React. Es la excepción a «nunca una página entera» (ADR 0010):
  es una herramienta interna, no contenido, y las páginas públicas no cargan nada de ella.
- **Sin HTML en los contenidos**: texto escapado y, donde hace falta, `**negrita**`.

**Consecuencias.** Añadir un campo es añadirlo al catálogo (en una colección, también una
migración), a su texto inicial, a su etiqueta y a la sección que lo pinta; los tests avisan si falta
algo. Los cambios tardan lo que tarde el despliegue. Las noticias, actividades y documentos de
ejemplo solo se ven con el CMS apagado: al encenderlo, las tablas empiezan vacías. Las fotos que se
dejan de usar siguen en Storage; los archivos de documentos, no. Quedan fuera el aviso del 016 (fijo
a propósito), los textos legales, el pie y el formulario de alta. El formulario de contacto sigue
sin enviar nada: el CMS solo cambia sus textos y motivos.
