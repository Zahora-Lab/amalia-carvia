import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import '../i18n'
import { ErrorBoundary } from './ErrorBoundary'

function Broken(): never {
  throw new Error('fallo de render')
}

describe('ErrorBoundary', () => {
  it('muestra el contenido si no hay errores', () => {
    render(<ErrorBoundary>todo bien</ErrorBoundary>)
    expect(screen.getByText('todo bien')).toBeInTheDocument()
  })

  it('muestra un mensaje genérico si un componente falla', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    )
    expect(screen.queryByText('fallo de render')).not.toBeInTheDocument()
    expect(screen.getByText(/Algo ha ido mal/)).toBeInTheDocument()
  })
})
