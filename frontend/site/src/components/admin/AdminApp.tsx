import { AuthGate, LoginForm, signOut, useAuth } from '@repo/shared/auth'
import { Tabs } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Notice } from '../ui/feedback/Notice'
import { ActionButton } from '../ui/form/ActionButton'
import styles from './Admin.module.css'
import { AdminsPanel } from './AdminsPanel'
import { ContentPanel, useConfirmLeave } from './ContentPanel'

type Tab = 'content' | 'admins'

/** Panel de gestión de contenidos: acceso, contenidos y (superadmin) quién puede entrar. */
export function AdminApp() {
  return (
    <AuthGate roles={['admin']} anonymous={<Login />} forbidden={<NoAccess />}>
      <Panel />
    </AuthGate>
  )
}

function Login() {
  const { t } = useTranslation()
  // Supabase vuelve con `#error=…` si el enlace ha caducado o ya se usó.
  const [linkFailed] = useState(() => window.location.hash.includes('error='))
  return (
    <main className={styles.login}>
      <img src="/logo.svg" alt={t('common.appName')} width="260" />
      <h1 className={styles.title}>{t('auth.title')}</h1>
      <p className={styles.muted}>{t('auth.lead')}</p>
      {linkFailed && <Notice tone="error">{t('auth.linkExpired')}</Notice>}
      <LoginForm redirectTo={`${window.location.origin}/admin/`} />
    </main>
  )
}

function NoAccess() {
  const { t } = useTranslation()
  return (
    <main className={styles.login}>
      <h1 className={styles.title}>{t('auth.noAccess')}</h1>
      <p className={styles.muted}>{t('auth.noAccessText')}</p>
      <ActionButton onClick={() => void signOut()}>{t('auth.signOut')}</ActionButton>
    </main>
  )
}

function Panel() {
  const { t } = useTranslation()
  const { user, role } = useAuth()
  const [tab, setTab] = useState<Tab>('content')
  const [dirty, setDirty] = useState(false)
  const confirmLeave = useConfirmLeave(dirty)

  const leaveTo = async (action: () => void) => {
    if (!(await confirmLeave())) return
    setDirty(false)
    action()
  }

  return (
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <h1 className={styles.brand}>{t('cms.title')}</h1>
        <div className={styles.session}>
          <a href="/" target="_blank" rel="noopener">
            {t('cms.viewSite')}
          </a>
          <span className={styles.muted}>{user?.email}</span>
          <ActionButton variant="text" onClick={() => void leaveTo(() => void signOut())}>
            {t('auth.signOut')}
          </ActionButton>
        </div>
      </header>
      <main className={styles.main}>
        {role === 'superadmin' && (
          <Tabs
            activeKey={tab}
            onChange={(key) => void leaveTo(() => setTab(key as Tab))}
            items={[
              { key: 'content', label: t('cms.tabs.content') },
              { key: 'admins', label: t('cms.tabs.admins') },
            ]}
          />
        )}
        {tab === 'content' ? (
          <ContentPanel dirty={dirty} onDirtyChange={setDirty} />
        ) : (
          <AdminsPanel />
        )}
      </main>
    </div>
  )
}
