import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import '../i18n'
import { LoginForm } from './LoginForm'

const requestLoginLink = vi.hoisted(() =>
  vi.fn<(email: string, redirectTo: string) => Promise<void>>(),
)
const signIn = vi.hoisted(() => vi.fn<(email: string, password: string) => Promise<boolean>>())
vi.mock('./store', () => ({ requestLoginLink, signIn }))

const submitPassword = async () => {
  render(<LoginForm redirectTo="https://web.test/admin/" />)
  await userEvent.type(screen.getByLabelText('Correo electrónico'), 'ana@example.com')
  await userEvent.type(screen.getByLabelText('Contraseña'), 'Clave-2027x')
  await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
}

describe('LoginForm con contraseña', () => {
  beforeEach(() => signIn.mockReset())

  it('entra con correo y contraseña', async () => {
    signIn.mockResolvedValueOnce(true)
    await submitPassword()
    expect(signIn).toHaveBeenCalledWith('ana@example.com', 'Clave-2027x')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('avisa si no coinciden', async () => {
    signIn.mockResolvedValueOnce(false)
    await submitPassword()
    expect(await screen.findByRole('alert')).toHaveTextContent('no son correctos')
  })
})

const submit = async (email?: string) => {
  render(<LoginForm redirectTo="https://web.test/admin/" />)
  await userEvent.click(screen.getByRole('button', { name: 'Primera vez o contraseña olvidada' }))
  if (email) await userEvent.type(screen.getByLabelText('Correo electrónico'), email)
  await userEvent.click(screen.getByRole('button', { name: 'Enviarme el enlace' }))
}

describe('LoginForm con enlace', () => {
  beforeEach(() => requestLoginLink.mockReset())

  it('pide un correo válido', async () => {
    await submit('ana')
    expect(await screen.findByText('El correo no es válido')).toBeInTheDocument()
    expect(requestLoginLink).not.toHaveBeenCalled()
  })

  it('envía el enlace sin decir si el correo está habilitado', async () => {
    requestLoginLink.mockResolvedValueOnce(undefined)
    await submit('ana@example.com')
    expect(await screen.findByText('Revisa tu correo')).toBeInTheDocument()
    expect(requestLoginLink).toHaveBeenCalledWith('ana@example.com', 'https://web.test/admin/')
  })

  it('avisa si no se pudo enviar', async () => {
    requestLoginLink.mockRejectedValueOnce(new Error('rate limit'))
    await submit('ana@example.com')
    expect(await screen.findByRole('alert')).toHaveTextContent('No hemos podido enviar el enlace')
  })
})
