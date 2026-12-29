import { AuthApiError } from '@supabase/supabase-js'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { signInWithOtp, signInWithPassword, updateUser } = vi.hoisted(() => ({
  signInWithOtp: vi.fn(),
  signInWithPassword: vi.fn(),
  updateUser: vi.fn(),
}))
vi.mock('../supabase', () => ({
  getSupabase: () => ({ auth: { signInWithOtp, signInWithPassword, updateUser } }),
}))

import { changePassword, requestLoginLink, signIn } from './store'

describe('requestLoginLink', () => {
  beforeEach(() => signInWithOtp.mockReset())

  it('nunca crea cuentas', async () => {
    signInWithOtp.mockResolvedValueOnce({ error: null })
    await requestLoginLink('ana@example.com', 'https://web.test/admin/')
    expect(signInWithOtp).toHaveBeenCalledWith({
      email: 'ana@example.com',
      options: { shouldCreateUser: false, emailRedirectTo: 'https://web.test/admin/' },
    })
  })

  it('no distingue un correo sin cuenta', async () => {
    const error = new AuthApiError('Signups not allowed for otp', 422, 'otp_disabled')
    signInWithOtp.mockResolvedValueOnce({ error })
    await expect(requestLoginLink('x@example.com', '/')).resolves.toBeUndefined()
  })

  it('propaga el resto de errores', async () => {
    const error = new AuthApiError('Too many', 429, 'over_email_send_rate_limit')
    signInWithOtp.mockResolvedValueOnce({ error })
    await expect(requestLoginLink('x@example.com', '/')).rejects.toBe(error)
  })
})

describe('signIn', () => {
  it('no distingue contraseña incorrecta de cuenta sin confirmar', async () => {
    signInWithPassword.mockResolvedValueOnce({ error: null })
    expect(await signIn('ana@example.com', 'x')).toBe(true)
    for (const code of ['invalid_credentials', 'email_not_confirmed']) {
      signInWithPassword.mockResolvedValueOnce({ error: new AuthApiError('', 400, code) })
      expect(await signIn('ana@example.com', 'x')).toBe(false)
    }
  })

  it('propaga el resto de errores', async () => {
    const error = new AuthApiError('Too many', 429, 'over_request_rate_limit')
    signInWithPassword.mockResolvedValueOnce({ error })
    await expect(signIn('ana@example.com', 'x')).rejects.toBe(error)
  })
})

describe('changePassword', () => {
  it('traduce los problemas de Supabase', async () => {
    updateUser.mockResolvedValueOnce({ error: null })
    expect(await changePassword('Clave-2027x')).toBeNull()
    updateUser.mockResolvedValueOnce({ error: new AuthApiError('', 422, 'same_password') })
    expect(await changePassword('Clave-2027x')).toBe('same')
    updateUser.mockResolvedValueOnce({ error: new AuthApiError('', 500, 'unexpected_failure') })
    expect(await changePassword('Clave-2027x')).toBe('failed')
  })
})
