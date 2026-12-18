/** Validadores del formulario de alta. Devuelven `null` si el valor es válido o el mensaje de error. */

const DNI_LETTERS = 'TRWAGMYFPDXBNJZSQVHLCKE'

/** Quita espacios y guiones y pasa a mayúsculas. */
export function normalizeDocument(value: string): string {
  return value.replace(/[\s-]/g, '').toUpperCase()
}

/** DNI (8 cifras + letra) o NIE (X/Y/Z + 7 cifras + letra), con letra de control. */
export function validateDniNie(value: string): string | null {
  const doc = normalizeDocument(value)
  if (!doc) return 'Introduce tu DNI o NIE.'

  let digits: string
  if (/^\d{8}[A-Z]$/.test(doc)) {
    digits = doc.slice(0, 8)
  } else if (/^[XYZ]\d{7}[A-Z]$/.test(doc)) {
    digits = String('XYZ'.indexOf(doc.charAt(0))) + doc.slice(1, 8)
  } else {
    return 'Formato no válido. Ej.: 12345678Z (DNI) o X1234567L (NIE).'
  }

  const expected = DNI_LETTERS[Number(digits) % 23]
  return doc.at(-1) === expected ? null : 'La letra no corresponde al número del documento.'
}

const EMAIL_RE =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/

export function validateEmail(value: string): string | null {
  const email = value.trim()
  if (!email) return 'Introduce tu correo electrónico.'
  if (!EMAIL_RE.test(email) || email.includes('..') || email.startsWith('.') || /\.@/.test(email)) {
    return 'Correo electrónico no válido. Ej.: nombre@dominio.org'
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

/** IBAN con longitud de su país y dígitos de control (módulo 97). */
export function validateIban(value: string): string | null {
  const iban = normalizeIban(value)
  if (!iban) return 'Introduce el IBAN de la cuenta de domiciliación.'
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(iban)) {
    return 'Formato no válido. Ej.: ES91 2100 0418 4502 0005 1332'
  }

  const expectedLength = IBAN_LENGTHS[iban.slice(0, 2)]
  if (!expectedLength) return 'País del IBAN no admitido para domiciliación SEPA.'
  if (iban.length !== expectedLength) {
    return `Un IBAN de ${iban.slice(0, 2)} debe tener ${expectedLength} caracteres (tiene ${iban.length}).`
  }

  const rearranged = iban.slice(4) + iban.slice(0, 4)
  let remainder = 0
  for (const char of rearranged) {
    const code = char.charCodeAt(0)
    const chunk = code >= 65 ? String(code - 55) : char
    for (const digit of chunk) remainder = (remainder * 10 + Number(digit)) % 97
  }
  return remainder === 1 ? null : 'El IBAN no es válido: revisa los dígitos.'
}
