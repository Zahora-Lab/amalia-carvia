# Frontend

- `site/` (Astro): páginas `.astro` que se sirven como HTML estático.
  - Una página por ruta en `src/pages/`; el layout común (cabecera, pie, navegación móvil y
    modales globales) está en `src/layouts/BaseLayout.astro`.
  - Bloques interactivos: islas React en `src/components/react/` con Tailwind (sin Ant Design).
  - Navegación y modales desde las islas: `src/lib/actions.ts` (`navigate`, `openJoinModal`).
  - Iconos Material Symbols autoalojados y recortados: si usas uno nuevo, regenera la fuente
    con `scripts/subset-icons.py`.
- Formato y lint: Biome (`npm run lint:fix`).
