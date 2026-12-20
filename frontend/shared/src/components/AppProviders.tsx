import { App as AntdApp, ConfigProvider } from 'antd'
import esES from 'antd/locale/es_ES'
import { type ComponentType, createElement, type ReactNode } from 'react'
import { I18nextProvider } from 'react-i18next'
import { i18n } from '../i18n'
import { initObservability } from '../observability'
import { theme } from '../theme'
import { DataProvider } from './DataProvider'
import { ErrorBoundary } from './ErrorBoundary'

initObservability()

type Provider = ComponentType<{ children: ReactNode }>

function AntdProvider({ children }: { children: ReactNode }) {
  return (
    <ConfigProvider theme={theme} locale={esES}>
      <AntdApp>{children}</AntdApp>
    </ConfigProvider>
  )
}

function I18nProvider({ children }: { children: ReactNode }) {
  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
}

/** De fuera a dentro. Cada módulo añade aquí su provider, si lo necesita. */
const providers: Provider[] = [ErrorBoundary, AntdProvider, I18nProvider, DataProvider]

/**
 * Providers comunes: errores, Ant Design, i18n y, según los módulos, React Query y la sesión.
 * En la SPA envuelve toda la app; en Astro envuelve cada isla (ver `IslandRoot`).
 * Como el QueryClient, la sesión y Supabase son singletons, las islas comparten estado.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return providers.reduceRight<ReactNode>(
    (content, Wrapper) => createElement(Wrapper, null, content),
    children,
  )
}
