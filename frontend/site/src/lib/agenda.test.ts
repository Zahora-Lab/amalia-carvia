import { describe, expect, it } from 'vitest'
import { type AgendaEvent, agendaView } from './agenda'

const event = (id: string, day: string, startTime = '18:00', featured = false): AgendaEvent => ({
  id,
  day,
  startTime,
  featured,
  hidden: false,
  title: id,
  endTime: '',
  tag: '',
  location: '',
  description: '',
  note: '',
})

const EVENTS = [
  event('c', '2027-02-01'),
  event('b', '2026-12-10', '19:00'),
  event('a', '2026-12-10', '10:00'),
]

describe('agendaView', () => {
  it('ordena por fecha y hora y solo lista meses con actividad', () => {
    const view = agendaView(EVENTS, '2026-12-01')
    expect(view.events.map((e) => e.id)).toEqual(['a', 'b', 'c'])
    expect(view.months.map((m) => m.key)).toEqual(['2026-12', '2027-02'])
  })

  it('abre en el destacado, el próximo o el último', () => {
    expect(
      agendaView([...EVENTS, event('d', '2027-03-01', '18:00', true)], '2026-01-01'),
    ).toMatchObject({ initialDay: '2027-03-01' })
    expect(agendaView(EVENTS, '2026-12-11').initialDay).toBe('2027-02-01')
    expect(agendaView(EVENTS, '2030-01-01').initialDay).toBe('2027-02-01')
    expect(agendaView([], '2030-01-01')).toEqual({ events: [], months: [], initialDay: '' })
  })
})
