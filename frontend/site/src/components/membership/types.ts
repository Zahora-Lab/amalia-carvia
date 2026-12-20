export const QUOTAS = ['10', '5', '15'] as const
export type Quota = (typeof QUOTAS)[number]

/** Valores del formulario de alta (los nombres de campo de `Form.Item`). */
export interface MembershipValues {
  firstName: string
  lastName: string
  document: string
  email: string
  phone: string
  address: string
  quota: Quota
  iban: string
  acceptDecalogo: boolean
  acceptRgpd: boolean
  acceptNewsletter: boolean
}

export const INITIAL_VALUES: Partial<MembershipValues> = {
  quota: '10',
  acceptDecalogo: false,
  acceptRgpd: false,
  acceptNewsletter: true,
}

export const SECTIONS = ['identity', 'contact', 'quota', 'commitment'] as const
export type SectionKey = (typeof SECTIONS)[number]
