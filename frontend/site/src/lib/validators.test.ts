import { describe, expect, it } from 'vitest'
import { formatIban, validateDniNie, validateEmail, validateIban } from './validators'

describe('validateDniNie', () => {
  it('acepta DNI y NIE con su letra de control', () => {
    expect(validateDniNie('12345678Z')).toBeNull()
    expect(validateDniNie('x1234567l')).toBeNull()
    expect(validateDniNie('12345678-z')).toBeNull()
  })

  it('devuelve el código del error', () => {
    expect(validateDniNie('')).toBe('required')
    expect(validateDniNie('1234')).toBe('format')
    expect(validateDniNie('12345678A')).toBe('letter')
  })
})

describe('validateEmail', () => {
  it('acepta correos válidos y rechaza el resto', () => {
    expect(validateEmail('nombre@dominio.org')).toBeNull()
    expect(validateEmail(' ')).toBe('required')
    expect(validateEmail('nombre@dominio')).toBe('format')
    expect(validateEmail('nombre..x@dominio.org')).toBe('format')
  })
})

describe('validateIban', () => {
  it('acepta un IBAN válido con o sin espacios', () => {
    expect(validateIban('ES91 2100 0418 4502 0005 1332')).toBeNull()
    expect(validateIban('es9121000418450200051332')).toBeNull()
  })

  it('devuelve el código del error y los datos de la longitud', () => {
    expect(validateIban('')).toEqual({ code: 'required' })
    expect(validateIban('1234')).toEqual({ code: 'format' })
    expect(validateIban('US12 3456 7890')).toEqual({ code: 'country' })
    expect(validateIban('ES91 2100 0418')).toEqual({
      code: 'length',
      country: 'ES',
      expected: 24,
      actual: 12,
    })
    expect(validateIban('ES00 2100 0418 4502 0005 1332')).toEqual({ code: 'checksum' })
  })

  it('formatea el IBAN en grupos de cuatro', () => {
    expect(formatIban('es9121000418450200051332')).toBe('ES91 2100 0418 4502 0005 1332')
  })
})
