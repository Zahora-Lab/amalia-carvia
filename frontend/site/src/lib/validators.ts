/**
 * Validadores del formulario de alta. Devuelven `null` si el valor es válido o el código del error;
 * el texto de cada código está en i18n (`membership.errors.*`).
 */

const DNI_LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE'

/** Quita espacios y guiones y pasa a mayúsculas. */
export function normalizeDocument(value: string): string {
  return value.replace(/[\s-]/g, '').toUpperCase()
}

/** DNI (8 cifras + letra) o NIE (X/Y/Z + 7 cifras + letra), con letra de control. */
export type DocumentError = 'required' | 'format' | 'letter'

export function validateDniNie(value: string): DocumentError | null {
  const doc = normalizeDocument(value)
  if (!doc) return 'required'

  let digits: string
  if (/^\d{8}[A-Z]$/.test(doc)) {
    digits = doc.slice(0, 8)
  } else if (/^[XYZ]\d{7}[A-Z]$/.test(doc)) {
    digits = String('XYZ'.indexOf(doc.charAt(0))) + doc.slice(1, 8)
  } else {
    return 'format'
  }

  const expected = DNI_LETTERS[Number(digits) % 23]
  return doc.at(-1) === expected ? null : 'letter'
}

const EMAIL_RE =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/

export type EmailError = 'required' | 'format'

export function validateEmail(value: string): EmailError | null {
  const email = value.trim()
  if (!email) return 'required'
  if (!EMAIL_RE.test(email) || email.includes('..') || email.startsWith('.') || /\.@/.test(email)) {
    return 'format'
  }
  return null
}

/** Longitud del IBAN por país (zona SEPA más habitual). */
const IBAN_LENGTHS: Record<string, number> = {
  AD: 24,
  AT: 20,
  BE: 16,
  BG: 22,
  CH: 21,
  CY: 28,
  CZ: 24,
  DE: 22,
  DK: 18,
  EE: 20,
  ES: 24,
  FI: 18,
  FR: 27,
  GB: 22,
  GI: 23,
  GR: 27,
  HR: 21,
  HU: 28,
  IE: 22,
  IS: 26,
  IT: 27,
  LI: 21,
  LT: 20,
  LU: 20,
  LV: 21,
  MC: 27,
  MT: 31,
  NL: 18,
  NO: 15,
  PL: 28,
  PT: 25,
  RO: 24,
  SE: 24,
  SI: 19,
  SK: 24,
  SM: 27,
}

/** Quita espacios y pasa a mayúsculas. */
export function normalizeIban(value: string): string {
  return value.replace(/\s+/g, '').toUpperCase()
}

/** Agrupa el IBAN de 4 en 4 caracteres para mostrarlo. */
export function formatIban(value: string): string {
  return normalizeIban(value)
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 34)
    .replace(/(.{4})(?=.)/g, '$1 ')
}

export type IbanError =
  | { code: 'required' | 'format' | 'country' | 'checksum' }
  | { code: 'length'; country: string; expected: number; actual: number }

/** IBAN con longitud de su país y dígitos de control (módulo 97). */
export function validateIban(value: string): IbanError | null {
  const iban = normalizeIban(value)
  if (!iban) return { code: 'required' }
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(iban)) return { code: 'format' }

  const country = iban.slice(0, 2)
  const expected = IBAN_LENGTHS[country]
  if (!expected) return { code: 'country' }
  if (iban.length !== expected) {
    return { code: 'length', country, expected, actual: iban.length }
  }

  const rearranged = iban.slice(4) + iban.slice(0, 4)
  let remainder = 0
  for (const char of rearranged) {
    const code = char.charCodeAt(0)
    const chunk = code >= 65 ? String(code - 55) : char
    for (const digit of chunk) remainder = (remainder * 10 + Number(digit)) % 97
  }
  return remainder === 1 ? null : { code: 'checksum' }
}
