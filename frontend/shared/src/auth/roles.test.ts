import { describe, expect, it } from 'vitest'
import { hasRole, parseRole } from './roles'

describe('roles', () => {
  it('superadmin pasa cualquier comprobación', () => {
    expect(hasRole('superadmin', ['admin'])).toBe(true)
  })

  it('comprueba el rol', () => {
    expect(hasRole('admin', ['admin'])).toBe(true)
    expect(hasRole('admin', ['superadmin'])).toBe(false)
    expect(hasRole('user', ['admin'])).toBe(false)
  })

  it('un rol desconocido se trata como user', () => {
    expect(parseRole('hacker')).toBe('user')
    expect(parseRole(undefined)).toBe('user')
    expect(parseRole('admin')).toBe('admin')
  })
})
