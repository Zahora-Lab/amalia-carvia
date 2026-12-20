import { validateDniNie, validateEmail, validateIban } from '../../lib/validators'
import type { MembershipValues, SectionKey } from './types'

const filled = (value: string | undefined) => Boolean(value?.trim())

/** Qué secciones del alta están completas y válidas (para marcar el índice). */
export function sectionProgress(values: Partial<MembershipValues>): Record<SectionKey, boolean> {
  return {
    identity:
      filled(values.firstName) && filled(values.lastName) && !validateDniNie(values.document ?? ''),
    contact: !validateEmail(values.email ?? '') && filled(values.phone) && filled(values.address),
    quota: Boolean(values.quota) && !validateIban(values.iban ?? ''),
    commitment: Boolean(values.acceptDecalogo && values.acceptRgpd),
  }
}
