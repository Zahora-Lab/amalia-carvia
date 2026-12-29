import { AuthApiError } from '@supabase/supabase-js'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const signInWithOtp = vi.hoisted(() => vi.fn())
vi.mock('../supabase', () => ({ getSupabase: () => ({ auth: { signInWithOtp } }) }))

import { requestLoginLink } from './store'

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
