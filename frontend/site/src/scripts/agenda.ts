/**
 * Agenda de la portada: cambia de mes y muestra los eventos del día elegido. Todo el HTML (meses,
 * días y eventos) ya está en la página; aquí solo se alterna qué parte se ve.
 *
 * - `[data-agenda-month="AAAA-MM"]`: panel de un mes (y `[data-agenda-title="AAAA-MM"]`, su título).
 * - `[data-agenda-goto="AAAA-MM"]`: botón para ir a otro mes.
 * - `[data-agenda-day="AAAA-MM-DD"]`: día con actividad; `[data-agenda-event="AAAA-MM-DD"]`,
 *   el detalle de cada evento de ese día.
 */
function showMonth(root: HTMLElement, month: string) {
  for (const el of root.querySelectorAll<HTMLElement>('[data-agenda-month], [data-agenda-title]')) {
    el.hidden = (el.dataset.agendaMonth ?? el.dataset.agendaTitle) !== month
  }
  const panel = root.querySelector<HTMLElement>(`[data-agenda-month="${month}"]`)
  const firstDay = panel?.querySelector<HTMLElement>('[data-agenda-day]')?.dataset.agendaDay
  if (firstDay) showDay(root, firstDay)
}

function showDay(root: HTMLElement, date: string) {
  for (const day of root.querySelectorAll<HTMLElement>('[data-agenda-day]')) {
    day.setAttribute('aria-pressed', String(day.dataset.agendaDay === date))
  }
  for (const event of root.querySelectorAll<HTMLElement>('[data-agenda-event]')) {
    event.hidden = event.dataset.agendaEvent !== date
  }
}

for (const root of document.querySelectorAll<HTMLElement>('[data-agenda]')) {
  root.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null
    const goto = target?.closest<HTMLElement>('[data-agenda-goto]')?.dataset.agendaGoto
    if (goto) return showMonth(root, goto)
    const day = target?.closest<HTMLElement>('[data-agenda-day]')?.dataset.agendaDay
    if (day) showDay(root, day)
  })
}
