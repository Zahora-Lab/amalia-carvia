import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { resources } from './resources'

export const defaultNS = 'translation'

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources,
    lng: 'es',
    fallbackLng: 'es',
    defaultNS,
    // Recursos en el bundle: init síncrono, así `t()` ya funciona en el HTML que genera Astro.
    initAsync: false,
    interpolation: { escapeValue: false }, // React ya escapa el contenido
  })
}

export { i18n }
