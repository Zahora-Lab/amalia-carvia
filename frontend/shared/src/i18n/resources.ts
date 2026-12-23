// Textos por idioma, un fichero JSON por módulo (locales/<idioma>/<módulo>.json).
// La web solo está en castellano; para otro idioma, añade su carpeta con las mismas claves.
import esAuth from './locales/es/auth.json'
import esCms from './locales/es/cms.json'
import esCommon from './locales/es/common.json'
import esContacto from './locales/es/contacto.json'
import esHome from './locales/es/home.json'
import esLayout from './locales/es/layout.json'
import esMembership from './locales/es/membership.json'
import esNosotras from './locales/es/nosotras.json'

const es = {
  common: esCommon,
  layout: esLayout,
  home: esHome,
  nosotras: esNosotras,
  contacto: esContacto,
  membership: esMembership,
  auth: esAuth,
  cms: esCms,
}

export type Translations = typeof es

export const resources = { es: { translation: es } } as const
