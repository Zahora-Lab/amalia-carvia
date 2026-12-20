# 0010 · Astro puro para el contenido y Ant Design solo en formularios

Sustituye a [0009](0009-web-desde-ai-studio-con-tailwind.md).

**Contexto.** Al portar la web desde AI Studio cada página acabó siendo una isla React entera
con Tailwind, y los formularios llevaban un `useState` por campo. Eso contradice el módulo
`astro` (HTML estático) y el estándar del boilerplate (Ant Design como única librería de
componentes, CSS propio, textos en i18n). Issues #6, #7 y #8.

**Decisión.**
- Contenido, maquetación y diálogos de solo lectura en componentes `.astro` puros, con
  `<dialog>` nativo y scripts pequeños sobre atributos `data-*` para lo interactivo ligero.
- Formularios (alta de socia, contacto) como islas React con `Form` de Ant Design, montadas
  con `IslandRoot`. Se añade el módulo `react` del boilerplate (`@repo/shared`).
- Composición en cuatro capas: base (Ant Design o HTML) → wrapper con props → `components/ui/`
  → componente de sección. Ver `frontend/AGENTS.md`.
- Estilos: tokens CSS (`tokens.css`) iguales al tema de Ant Design; `<style>` con ámbito en
  `.astro` y CSS Modules en React. Se quita Tailwind.
- Textos en i18n (`locales/es/*.json`), compartidos por `.astro` (`t()` al generar el HTML) e
  islas (`useTranslation`). Solo castellano por ahora.

**Consecuencias.** Las páginas llegan como HTML sin React; solo se descarga Ant Design donde hay
un formulario (≈180 KB gzip, compartido por las dos islas). Las islas `client:only` no se ven sin
JavaScript. Añadir un texto es añadir una clave; un icono nuevo obliga a regenerar la fuente.
