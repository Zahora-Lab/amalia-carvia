/** Estructura y contenido inicial de la portada: ids, iconos, fechas e imágenes. Los textos van en i18n (`home.*`). */

export const HERO_IMAGE = '/images/acto-en-la-plaza.webp'

/** Noticias iniciales; `photo` indica si llevan la foto de la portada. */
export const NEWS = [
  { id: 'cronica-8m', published_on: '2024-10-30', featured: true, photo: true },
  { id: 'club-lectura', published_on: '2024-11-12', featured: false, photo: false },
  { id: 'trabajadoras-hogar', published_on: '2024-10-17', featured: false, photo: false },
  { id: 'maestras-librepensadoras', published_on: '2024-10-08', featured: false, photo: false },
] as const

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

/** Eventos iniciales de la agenda. El texto de cada uno está en `home.agenda.events.<id>`. */
export const AGENDA_EVENTS = [
  { id: '10-10', type: 'convocatoria', day: '2024-10-10', start_time: '18:00', end_time: '20:00' },
  { id: '10-24', type: 'evento', day: '2024-10-24', start_time: '18:30', end_time: '20:30' },
  { id: '11-07', type: 'evento', day: '2024-11-07', start_time: '18:00', end_time: '20:00' },
  {
    id: '11-14',
    type: 'taller',
    day: '2024-11-14',
    start_time: '18:30',
    end_time: '20:45',
    featured: true,
  },
  { id: '11-21', type: 'taller', day: '2024-11-21', start_time: '19:00', end_time: '21:00' },
  { id: '11-25', type: 'convocatoria', day: '2024-11-25', start_time: '18:00', end_time: '20:30' },
  { id: '12-05', type: 'evento', day: '2024-12-05', start_time: '18:30', end_time: '20:30' },
  { id: '12-19', type: 'convocatoria', day: '2024-12-19', start_time: '18:00', end_time: '20:30' },
] as const
