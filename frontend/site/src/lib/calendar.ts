/** Utilidades de calendario para la agenda (meses que empiezan en lunes, textos en castellano). */

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** Días que se ven en la cuadrícula de un mes: los del mes anterior, los del mes y los del siguiente. */
export function monthGrid(year: number, month: number) {
  const first = new Date(Date.UTC(year, month - 1, 1))
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const prevMonthDays = new Date(Date.UTC(year, month - 1, 0)).getUTCDate()
  const startOffset = (first.getUTCDay() + 6) % 7 // lunes = 0

  const leading = Array.from({ length: startOffset }, (_, i) => prevMonthDays - startOffset + 1 + i)
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)
  const trailing = Array.from(
    { length: (7 - ((startOffset + daysInMonth) % 7)) % 7 },
    (_, i) => i + 1,
  )
  return { leading, days, trailing }
}

/** «Noviembre 2024». */
export function monthLabel(year: number, month: number): string {
  const name = new Intl.DateTimeFormat('es', { month: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, month - 1, 1)),
  )
  return `${capitalize(name)} ${year}`
}

/** «Jueves, 14 de noviembre». */
export function dayLabel(year: number, month: number, day: number): string {
  return capitalize(
    new Intl.DateTimeFormat('es', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(year, month - 1, day))),
  )
}
