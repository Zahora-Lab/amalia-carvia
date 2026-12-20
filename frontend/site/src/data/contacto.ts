/** Redes sociales de la página Contacto (los textos van en `contacto.networks.items.*`). */
export const SOCIAL_NETWORKS = [
  { id: 'twitter', href: 'https://twitter.com' },
  { id: 'facebook', href: 'https://facebook.com' },
  { id: 'instagram', href: 'https://instagram.com' },
  { id: 'telegram', href: 'https://t.me' },
] as const

export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number]['id']
