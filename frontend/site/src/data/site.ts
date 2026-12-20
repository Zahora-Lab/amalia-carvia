/** Páginas de la web y su ruta. */
export const ROUTES = {
  inicio: '/',
  nosotras: '/nosotras/',
  contacto: '/contacto/',
} as const

export type PageRoute = keyof typeof ROUTES

export const NAV_ITEMS: { id: PageRoute; icon: string }[] = [
  { id: 'inicio', icon: 'auto_stories' },
  { id: 'nosotras', icon: 'diversity_1' },
  { id: 'contacto', icon: 'forum' },
]

export const LEGAL_TOPICS = ['aviso-legal', 'privacidad', 'cookies', 'accesibilidad'] as const
export type LegalTopic = (typeof LEGAL_TOPICS)[number]

/** Id del diálogo de un texto legal (lo abre `data-open-dialog`). */
export const legalDialogId = (topic: LegalTopic) => `legal-${topic}`

/** Motivos de contacto (el texto de cada uno está en `contacto.form.reason.options`). */
export const CONTACT_REASONS = [
  'info',
  'apoyo-emocional',
  'orientacion-legal',
  'alta-participacion',
  'archivo-cultura',
  'prensa-alianzas',
  'otro',
] as const
export type ContactReason = (typeof CONTACT_REASONS)[number]
