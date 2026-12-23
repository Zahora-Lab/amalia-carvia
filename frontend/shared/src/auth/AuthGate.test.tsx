import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useAuthStore } from './store'
import '../i18n'
import { AuthGate } from './AuthGate'

function setAuth(state: Partial<ReturnType<typeof useAuthStore.getState>>) {
  useAuthStore.setState({
    status: 'authenticated',
    session: null,
    role: 'user',
    ...state,
  })
}

describe('AuthGate', () => {
  beforeEach(() => setAuth({}))

  it('muestra el contenido con sesión', () => {
    render(<AuthGate>contenido privado</AuthGate>)
    expect(screen.getByText('contenido privado')).toBeInTheDocument()
  })

  it('muestra la alternativa sin sesión', () => {
    setAuth({ status: 'anonymous' })
    render(<AuthGate anonymous={<a href="/login">login</a>}>contenido privado</AuthGate>)
    expect(screen.queryByText('contenido privado')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'login' })).toBeInTheDocument()
  })

  it('bloquea a quien no tiene el rol', () => {
    render(<AuthGate roles={['admin']}>panel admin</AuthGate>)
    expect(screen.queryByText('panel admin')).not.toBeInTheDocument()
    expect(screen.getByText('No tienes permiso para ver esta página')).toBeInTheDocument()
  })

  it('deja pasar al superadmin', () => {
    setAuth({ role: 'superadmin' })
    render(<AuthGate roles={['admin']}>panel admin</AuthGate>)
    expect(screen.getByText('panel admin')).toBeInTheDocument()
  })
})
