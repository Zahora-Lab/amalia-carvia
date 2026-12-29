import { t } from '../i18n'

const WORDS_PER_MINUTE = 200

/** «30 oct 2024». */
export function shortDate(day: string): string {
  return new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeZone: 'UTC' }).format(
    new Date(`${day}T00:00:00Z`),
  )
}

/** «3 min de lectura», calculado a partir del texto. */
export function readTime(paragraphs: readonly string[]): string {
  const words = paragraphs.join(' ').split(/\s+/).filter(Boolean).length
  return t('home.news.readTime', { minutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)) })
}
