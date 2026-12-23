import { Result, Spin } from 'antd'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { hasRole, type Role } from './roles'
import { useAuthStore } from './store'

interface AuthGateProps {
  children: ReactNode
  /** Si se indica, solo pasan estos roles (superadmin siempre pasa). */
  roles?: readonly Role[]
  /** Qué mostrar si no hay sesión (por ejemplo, un enlace al login). */
  anonymous?: ReactNode
  /** Qué mostrar si hay sesión pero sin el rol necesario. */
  forbidden?: ReactNode
}

/** Muestra su contenido solo con sesión (y rol). Solo es UX: la API y RLS siguen decidiendo. */
export function AuthGate({ children, roles, anonymous, forbidden }: AuthGateProps) {
  const { t } = useTranslation()
  const status = useAuthStore((state) => state.status)
  const role = useAuthStore((state) => state.role)

  if (status === 'loading') {
    return <Spin size="large" tip={t('common.loading')} fullscreen />
  }
  if (status === 'anonymous') {
    return anonymous ?? <Result status="403" title={t('auth.mustSignIn')} />
  }
  if (roles && !hasRole(role, roles)) {
    return forbidden ?? <Result status="403" title={t('common.forbidden')} />
  }
  return children
}
