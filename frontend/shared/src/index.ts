// @repo/shared — núcleo común de los frontends. Cada módulo tiene su propio punto de entrada:
// @repo/shared/auth, /api, /data, /supabase y /notes (según los módulos del proyecto).
export { AppProviders } from './components/AppProviders'
export { ErrorBoundary } from './components/ErrorBoundary'
export { ErrorFallback } from './components/ErrorFallback'
export { getEnv } from './env'
export { i18n } from './i18n'
export { reportError } from './observability'
export { theme } from './theme'
