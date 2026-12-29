# Frontend

- `shared/` (`@repo/shared`) es la única fuente de lógica común. Su raíz exporta el núcleo
  (providers, errores, tema, i18n) y cada módulo tiene su punto de entrada:
  `@repo/shared/supabase`, `/auth`, `/api`, `/data` (según los módulos del proyecto).
- No importes nombres condicionales del mismo paquete en una sola línea: un import por punto de
  entrada (así el proyecto se puede recortar por módulos sin romper imports).

## `site/` (Astro)

- Páginas `.astro` que se sirven como HTML estático; una por ruta en `src/pages/`. El layout
  común (cabecera, pie, navegación móvil, textos legales y la isla del alta) está en
  `src/layouts/BaseLayout.astro`.
- **Contenido, maquetación y diálogos de solo lectura: componentes `.astro` puros** (HTML + CSS,
  `<dialog>` nativo). Nada de React para pintar páginas ni secciones.
- **Formularios y zonas realmente interactivas: islas React con Ant Design** (`Form` + `rules`,
  nunca un `useState` por campo). Toda isla vive en `src/islands/`, se envuelve en `IslandRoot`
  y se monta con `client:only="react"`. Pocas islas y pequeñas: nunca una página entera (única
  excepción: el panel `/admin/`, ADR 0011).
- Comportamiento ligero sin framework (cambiar de mes, carrusel, guardar crónicas…): módulos en
  `src/scripts/` que actúan sobre atributos `data-*` del HTML ya generado.

### Composición de componentes (de dentro a fuera)

1. **Base**: componente de Ant Design (islas) o elemento HTML nativo (`.astro`).
2. **Wrapper que recibe props**: tipadas; decide variantes, tamaños y estados. Ej.: `Button.astro`
   (`variant`, `size`, `icon`) o `TextField.tsx` (`Form.Item` + `Input` con etiqueta y reglas).
3. **`src/components/ui/`**: donde viven todos los wrappers. `.astro` en la raíz; los de React
   agrupados en `form/`, `feedback/`, `overlay/`, `navigation/` e `icons/`.
4. **Componente listo para el proyecto**: `src/components/<sección>/` (`home/`, `nosotras/`,
   `contacto/`, `layout/`, `membership/`), montado solo con piezas de `ui/`.

Las páginas solo componen componentes de sección. Si un componente de sección necesita un
`Input`, un botón o un modal, usa el wrapper de `ui/` (o lo crea ahí), no Ant Design directamente.

### Estilos, textos y datos

- Estilos: tokens en `src/styles/tokens.css` (los mismos valores que el tema de Ant Design en
  `shared/src/theme.ts`) y `global.css` solo para el reset y cuatro utilidades. Cada `.astro` lleva
  su `<style>` con ámbito; cada componente React, su CSS Module. Sin Tailwind ni colores sueltos.
- Textos: i18n con claves tipadas, un JSON por sección en `shared/src/i18n/locales/es/`. En
  `.astro`, `t()` de `src/i18n.ts`; en las islas, `useTranslation()`. Mismas claves en los dos.
- Contenido editable: las secciones lo piden con `getBlock('<bloque>')` de `src/cms/content.ts`
  (`null` si está oculto); nunca con `t()`. Los textos de i18n de esos bloques son su contenido
  inicial (`src/cms/defaults.ts`). Campo nuevo: `blocks.json` + `defaults.ts` + etiqueta en `cms.json`.
  Noticias, agenda y documentos se piden con `getCollection('<colección>')`; sus campos están en
  `collections.json` y son columnas (campo nuevo: también una migración).
- Datos sin texto (ids, iconos, fechas, imágenes): `src/data/*.ts`. El texto de cada elemento se
  busca en i18n por su id.
- Iconos Material Symbols autoalojados y recortados: `<Icon name="…">` en `.astro` y
  `<MaterialIcon name="…">` en React. Si usas uno nuevo, regenera la fuente con
  `scripts/subset-icons.py`.

## Convenciones comunes

- Errores no previstos: `reportError()` de `@repo/shared` (y `ErrorBoundary`, ya incluido en `AppProviders`).
- Variables de entorno: solo `PUBLIC_*`, leídas con `getEnv()`. Documentarlas en `.env.example`.
- Tipos de la BD: `shared/src/types/database.ts` es generado (`npm run db:types`); no editar.
- Tests: Vitest junto al fichero (`*.test.ts(x)`).
- Formato y lint: Biome (`npm run lint:fix`).
