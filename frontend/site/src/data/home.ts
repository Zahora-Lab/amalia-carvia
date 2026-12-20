/** Estructura de la página de inicio: ids, iconos, fechas e imágenes. Los textos van en i18n (`home.*`). */

export const HERO_IMAGE = '/images/acto-en-la-plaza.webp'

/**
 * Imagen o vídeo de una noticia (`poster`: imagen previa del vídeo). `alt` es la clave de su texto
 * alternativo en i18n (`home.news.media.<alt>`).
 */
export interface NewsMedia {
  type: 'image' | 'video'
  src: string
  alt: 'actoEnLaPlaza'
  poster?: string
}

export const NEWS: readonly { id: NewsId; featured?: boolean; media?: NewsMedia }[] = [
  // Ejemplo de noticia con imagen: la destacada se muestra en dos columnas (imagen | texto).
  {
    id: 'cronica-8m',
    featured: true,
    media: { type: 'image', src: HERO_IMAGE, alt: 'actoEnLaPlaza' },
  },
  { id: 'club-lectura' },
  { id: 'trabajadoras-hogar' },
  { id: 'maestras-librepensadoras' },
]
export type NewsId =
  | 'cronica-8m'
  | 'club-lectura'
  | 'trabajadoras-hogar'
  | 'maestras-librepensadoras'

export const DECALOGO = [
  { id: '01', icon: 'history_edu' },
  { id: '02', icon: 'balance' },
  { id: '03', icon: 'school' },
  { id: '04', icon: 'shield_with_heart' },
  { id: '05', icon: 'front_hand' },
  { id: '06', icon: 'hub' },
  { id: '07', icon: 'record_voice_over' },
  { id: '08', icon: 'payments' },
  { id: '09', icon: 'palette' },
  { id: '10', icon: 'volunteer_activism' },
] as const

/** Eventos de la agenda. El id es `MM-DD` y enlaza con `home.agenda.events.<id>`. */
export const AGENDA_YEAR = 2024
export const AGENDA_MONTHS = [10, 11, 12] as const
export const AGENDA_EVENTS = [
  { id: '10-10' },
  { id: '10-24' },
  { id: '11-07' },
  { id: '11-14', featured: true },
  { id: '11-21' },
  { id: '11-25' },
  { id: '12-05' },
  { id: '12-19' },
] as const
export type AgendaEventId = (typeof AGENDA_EVENTS)[number]['id']
