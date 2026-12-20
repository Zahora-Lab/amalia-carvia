import { AppProviders } from '@repo/shared'
import type { ReactNode } from 'react'

/**
 * Raíz de TODA isla React. Monta los providers comunes (Ant Design, i18n, React Query, sesión
 * y Sentry). Supabase, la sesión y el QueryClient son singletons de módulo, así que todas las
 * islas de una página comparten estado sin pasar el token por localStorage a mano.
 *
 * Regla: pocas islas grandes. Una zona interactiva = una isla.
 */
export function IslandRoot({ children }: { children: ReactNode }) {
  return <AppProviders>{children}</AppProviders>
}
