import { Component, type ErrorInfo, type ReactNode } from 'react'
import { reportError } from '../observability'
import { ErrorFallback } from './ErrorFallback'

interface State {
  failed: boolean
  eventId: string | undefined
}

/** Captura errores de render, los registra y muestra un mensaje con el código para soporte. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  override state: State = { failed: false, eventId: undefined }

  static getDerivedStateFromError(): Partial<State> {
    return { failed: true }
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    this.setState({
      eventId: reportError(Object.assign(error, { componentStack: info.componentStack })),
    })
  }

  override render(): ReactNode {
    return this.state.failed ? <ErrorFallback eventId={this.state.eventId} /> : this.props.children
  }
}
