/** Estructura y contenido inicial de la portada: ids, iconos, fechas e imágenes. Los textos van en i18n (`home.*`). */

export const HERO_IMAGE = '/images/acto-en-la-plaza.webp'

/** Noticias iniciales; `photo` indica si llevan la foto de la portada. */
export const NEWS = [
  { id: 'cronica-8m', featured: true, photo: true },
  { id: 'club-lectura', featured: false, photo: false },
  { id: 'trabajadoras-hogar', featured: false, photo: false },
  { id: 'maestras-librepensadoras', featured: false, photo: false },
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
  { id: '10-10', day: '2024-10-10', startTime: '18:00', endTime: '20:00' },
  { id: '10-24', day: '2024-10-24', startTime: '18:30', endTime: '20:30' },
  { id: '11-07', day: '2024-11-07', startTime: '18:00', endTime: '20:00' },
  { id: '11-14', day: '2024-11-14', startTime: '18:30', endTime: '20:45', featured: true },
  { id: '11-21', day: '2024-11-21', startTime: '19:00', endTime: '21:00' },
  { id: '11-25', day: '2024-11-25', startTime: '18:00', endTime: '20:30' },
  { id: '12-05', day: '2024-12-05', startTime: '18:30', endTime: '20:30' },
  { id: '12-19', day: '2024-12-19', startTime: '18:00', endTime: '20:30' },
] as const
