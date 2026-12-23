import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import '../i18n'
import { LoginForm } from './LoginForm'

const requestLoginLink = vi.hoisted(() =>
  vi.fn<(email: string, redirectTo: string) => Promise<void>>(),
)
vi.mock('./store', () => ({ requestLoginLink }))

const submit = async (email?: string) => {
  render(<LoginForm redirectTo="https://web.test/admin/" />)
  if (email) await userEvent.type(screen.getByLabelText('Correo electrónico'), email)
  await userEvent.click(screen.getByRole('button', { name: 'Enviarme el enlace' }))
}

describe('LoginForm', () => {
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
