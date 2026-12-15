import type { PageRoute } from '../data/content'

export type LegalTopic = 'privacidad' | 'cookies' | 'accesibilidad' | 'aviso-legal'

const ROUTES: Record<PageRoute, string> = {
  inicio: '/',
  nosotras: '/nosotras/',
  contacto: '/contacto/',
}

const OPEN_JOIN = 'ac:open-join'
const OPEN_LEGAL = 'ac:open-legal'

/** URL de una página, con sección (#id) y motivo de contacto (?motivo=) opcionales. */
export function pageHref(page: PageRoute, sectionId?: string, contactReason?: string): string {
  const query = contactReason ? `?motivo=${encodeURIComponent(contactReason)}` : ''
  const hash = sectionId ? `#${sectionId}` : ''
  return `${ROUTES[page]}${query}${hash}`
}

/** Navega a otra página o, si es la misma, hace scroll suave hasta la sección. */
export function navigate(page: PageRoute, sectionId?: string, contactReason?: string): void {
  const samePage = window.location.pathname === ROUTES[page]
  if (samePage && !contactReason) {
    const target = sectionId ? document.getElementById(sectionId) : null
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      history.replaceState(null, '', `#${sectionId}`)
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    return
  }
  window.location.assign(pageHref(page, sectionId, contactReason))
}

export function openJoinModal(): void {
  window.dispatchEvent(new CustomEvent(OPEN_JOIN))
}

export function onOpenJoinModal(handler: () => void): () => void {
  window.addEventListener(OPEN_JOIN, handler)
  return () => window.removeEventListener(OPEN_JOIN, handler)
}

export function onOpenLegalModal(handler: (topic: LegalTopic) => void): () => void {
  const listener = (event: Event) => handler((event as CustomEvent<LegalTopic>).detail)
  window.addEventListener(OPEN_LEGAL, listener)
  return () => window.removeEventListener(OPEN_LEGAL, listener)
}
