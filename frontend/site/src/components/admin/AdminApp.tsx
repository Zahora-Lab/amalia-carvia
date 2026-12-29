import { AuthGate, LoginForm, signOut, useAuth } from '@repo/shared/auth'
import { Tabs } from 'antd'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { COLLECTION_NAMES, type CollectionName } from '../../cms/collections'
import { Notice } from '../ui/feedback/Notice'
import { ActionButton } from '../ui/form/ActionButton'
import styles from './Admin.module.css'
import { AdminsPanel } from './AdminsPanel'
import { CollectionPanel } from './CollectionPanel'
import { ContentPanel } from './ContentPanel'
import { PasswordDialog } from './PasswordDialog'
import { useConfirmLeave } from './useConfirmLeave'

type Tab = 'content' | CollectionName | 'admins'

/** Panel de gestión de contenidos: acceso, contenidos y (superadmin) quién puede entrar. */
export function AdminApp() {
  // Se lee antes de que Supabase limpie la dirección: quien entra con el enlace puede no tener
  // contraseña todavía (o haberla olvidado), así que se le ofrece crearla.
  const [cameFromLink] = useState(() => /type=(magiclink|invite|signup)/.test(window.location.hash))
  return (
    <AuthGate roles={['admin']} anonymous={<Login />} forbidden={<NoAccess />}>
      <Panel offerPassword={cameFromLink} />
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

function Panel({ offerPassword }: { offerPassword: boolean }) {
  const { t } = useTranslation()
  const { user, role } = useAuth()
  const [tab, setTab] = useState<Tab>('news')
  const [dirty, setDirty] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(offerPassword)
  const confirmLeave = useConfirmLeave(dirty)

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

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
          <ActionButton variant="text" onClick={() => setPasswordOpen(true)}>
            {t('auth.setPassword.open')}
          </ActionButton>
          <ActionButton variant="text" onClick={() => void leaveTo(() => void signOut())}>
            {t('auth.signOut')}
          </ActionButton>
        </div>
      </header>
      <PasswordDialog open={passwordOpen} onClose={() => setPasswordOpen(false)} />
      <main className={styles.main}>
        <Tabs
          activeKey={tab}
          onChange={(key) => void leaveTo(() => setTab(key as Tab))}
          items={[
            ...COLLECTION_NAMES.map((name) => ({ key: name, label: t(`cms.tabs.${name}`) })),
            { key: 'content', label: t('cms.tabs.content') },
            ...(role === 'superadmin' ? [{ key: 'admins', label: t('cms.tabs.admins') }] : []),
          ]}
        />
        {tab === 'content' && <ContentPanel dirty={dirty} onDirtyChange={setDirty} />}
        {tab === 'admins' && <AdminsPanel />}
        {tab !== 'content' && tab !== 'admins' && (
          <CollectionPanel key={tab} name={tab} dirty={dirty} onDirtyChange={setDirty} />
        )}
      </main>
    </div>
  )
}
