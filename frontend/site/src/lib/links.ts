import { type ContactReason, type PageRoute, ROUTES } from '../data/site'

/** URL de una página, con sección (#id) y motivo de contacto (?motivo=) opcionales. */
export function pageHref(page: PageRoute, sectionId?: string, contactReason?: ContactReason) {
  const query = contactReason ? `?motivo=${encodeURIComponent(contactReason)}` : ''
  const hash = sectionId ? `#${sectionId}` : ''
  return `${ROUTES[page]}${query}${hash}`
}
