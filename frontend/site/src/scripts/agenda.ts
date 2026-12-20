/**
 * Agenda de la portada: cambia de mes y muestra el evento del día elegido. Todo el HTML (meses,
 * días y eventos) ya está en la página; aquí solo se alterna qué parte se ve.
 *
 * - `[data-agenda-month="MM"]`: panel de un mes (y `[data-agenda-title="MM"]`, su título).
 * - `[data-agenda-goto="MM"]`: botón para ir a otro mes.
 * - `[data-agenda-day="MM-DD"]`: día con actividad; `[data-agenda-event="MM-DD"]`, su detalle.
 */
function showMonth(root: HTMLElement, month: string) {
  for (const el of root.querySelectorAll<HTMLElement>('[data-agenda-month], [data-agenda-title]')) {
    el.hidden = (el.dataset.agendaMonth ?? el.dataset.agendaTitle) !== month
  }
  const panel = root.querySelector<HTMLElement>(`[data-agenda-month="${month}"]`)
  const firstDay = panel?.querySelector<HTMLElement>('[data-agenda-day]')?.dataset.agendaDay
  if (firstDay) showEvent(root, firstDay)
}

function showEvent(root: HTMLElement, id: string) {
  for (const day of root.querySelectorAll<HTMLElement>('[data-agenda-day]')) {
    day.setAttribute('aria-pressed', String(day.dataset.agendaDay === id))
  }
  for (const event of root.querySelectorAll<HTMLElement>('[data-agenda-event]')) {
    event.hidden = event.dataset.agendaEvent !== id
  }
}

for (const root of document.querySelectorAll<HTMLElement>('[data-agenda]')) {
  root.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null
    const goto = target?.closest<HTMLElement>('[data-agenda-goto]')?.dataset.agendaGoto
    if (goto) return showMonth(root, goto)
    const day = target?.closest<HTMLElement>('[data-agenda-day]')?.dataset.agendaDay
    if (day) showEvent(root, day)
  })
}
