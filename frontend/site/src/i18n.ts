import { i18n } from '@repo/shared'

/**
 * `t()` para las páginas y componentes `.astro`: las mismas claves tipadas que usan las islas
 * con `useTranslation()` (JSON en `frontend/shared/src/i18n/locales/es/`). Se resuelve al
 * generar el HTML, así que no añade JavaScript al navegador.
 */
export const t = i18n.t.bind(i18n)
