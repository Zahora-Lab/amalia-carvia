/**
 * Carrusel de `ui/Carousel.astro`: botones anterior/siguiente, puntos y avance automático
 * (pausado al pasar el ratón o con el foco dentro, y desactivado con movimiento reducido).
 */
const INTERVAL_MS = 4500

for (const root of document.querySelectorAll<HTMLElement>('[data-carousel]')) {
  const slides = [...root.querySelectorAll<HTMLElement>('[data-slide]')]
  const dots = [...root.querySelectorAll<HTMLElement>('[data-slide-dot]')]
  let index = 0
  let paused = false

  const show = (next: number) => {
    index = (next + slides.length) % slides.length
    slides.forEach((slide, i) => {
      slide.hidden = i !== index
    })
    dots.forEach((dot, i) => {
      dot.setAttribute('aria-current', String(i === index))
    })
  }

  root.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null
    const button = target?.closest<HTMLElement>('[data-slide-step], [data-slide-dot]')
    if (!button) return
    if (button.dataset.slideStep) show(index + Number(button.dataset.slideStep))
    else show(Number(button.dataset.slideDot))
  })

  root.addEventListener('mouseenter', () => {
    paused = true
  })
  root.addEventListener('mouseleave', () => {
    paused = false
  })
  root.addEventListener('focusin', () => {
    paused = true
  })
  root.addEventListener('focusout', () => {
    paused = false
  })

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.setInterval(() => {
      if (!paused) show(index + 1)
    }, INTERVAL_MS)
  }
}
