import type { CollectionItem } from '../cms/collections'

export type AgendaEvent = CollectionItem<'agenda'>

export interface AgendaMonth {
  /** `AAAA-MM`. */
  key: string
  year: number
  month: number
}

/** Eventos por fecha y hora, meses con actividad y día que se ve al abrir la página. */
export function agendaView(items: readonly AgendaEvent[], today: string) {
  const events = items.toSorted((a, b) =>
    `${a.day} ${a.start_time}`.localeCompare(`${b.day} ${b.start_time}`),
  )
  const months: AgendaMonth[] = [...new Set(events.map((event) => event.day.slice(0, 7)))].map(
    (key) => ({ key, year: Number(key.slice(0, 4)), month: Number(key.slice(5)) }),
  )
  // El destacado; si no hay, el próximo; y si ya han pasado todos, el último.
  const initial =
    events.find((event) => event.featured) ??
    events.find((event) => event.day >= today) ??
    events.at(-1)
  return { events, months, initialDay: initial?.day ?? '' }
}
