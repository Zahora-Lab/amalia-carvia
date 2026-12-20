import 'i18next'
import type { Translations } from './resources'

// Claves de traducción tipadas: `t('common.home')` falla al compilar si la clave no existe.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation'
    resources: { translation: Translations }
  }
}
