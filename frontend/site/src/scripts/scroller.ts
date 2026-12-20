/**
 * Botones que desplazan una lista con scroll propio:
 * `data-scroll-target="<id de la lista>"` y `data-scroll-by="<píxeles, negativo para subir>"`.
 */
document.addEventListener('click', (event) => {
  const target = event.target instanceof Element ? event.target : null
  const button = target?.closest<HTMLElement>('[data-scroll-target]')
  if (!button) return
  const list = document.getElementById(button.dataset.scrollTarget ?? '')
  list?.scrollBy({ top: Number(button.dataset.scrollBy ?? 0), behavior: 'smooth' })
})
