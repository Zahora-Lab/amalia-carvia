# 0009 · Web portada desde AI Studio: islas React con Tailwind, sin Ant Design

> **Sustituido** por [0010](0010-astro-puro-y-formularios-con-ant-design.md).

**Contexto.** El diseño de la web se hizo en Google Stitch y se convirtió en una app de Vite +
React + Tailwind en Google AI Studio (una SPA con rutas por `#hash`). El proyecto se creó solo
con el módulo `astro`; el módulo `react` del boilerplate trae Ant Design e i18n, que no encajan
con un diseño ya cerrado en Tailwind.

**Decisión.** Astro estático con una página por ruta (`/`, `/nosotras/`, `/contacto/`) y los
bloques interactivos como islas React (`@astrojs/react`) estilizadas con Tailwind v4 y los
tokens del diseño (`src/styles/global.css`). Cabecera, pie y navegación móvil son `.astro`.
Los modales comunes viven en `GlobalModals` y se abren por eventos o con `data-open-join` /
`data-open-legal`. Fuentes autoalojadas (Fontsource y un recorte de Material Symbols) para no
enviar datos a Google (RGPD).

**Consecuencias.** HTML estático con SEO por página y el diseño de AI Studio intacto. No se usa
Ant Design ni `@repo/shared`; si más adelante hace falta login o API, habrá que decidir si se
adopta el módulo `react` o se sigue con Tailwind. Al añadir iconos hay que regenerar la fuente
con `frontend/site/scripts/subset-icons.py`.
