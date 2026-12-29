import { ApiError } from '@repo/shared/api'
import { useTranslation } from 'react-i18next'
import { Notice } from '../ui/feedback/Notice'
import { ActionButton } from '../ui/form/ActionButton'
import styles from './Admin.module.css'
import { serverErrorPaths } from './content'
import { PublishFailed } from './PublishFailed'
import type { usePublication } from './usePublication'

interface SaveBarProps {
  dirty: boolean
  saving: boolean
  /** Qué se lee cuando no hay cambios pendientes. */
  status: string
  error: unknown
  conflictTitle: string
  onReload: () => void
  publication: ReturnType<typeof usePublication>
}

/** Pie de los formularios: estado, errores al guardar y botón. */
export function SaveBar({
  dirty,
  saving,
  status,
  error,
  conflictTitle,
  onReload,
  publication,
}: SaveBarProps) {
  const { t } = useTranslation()
  return (
    <footer className={styles.saveBar}>
      {error instanceof ApiError && error.code === 'stale_version' ? (
        <Notice tone="error" title={conflictTitle}>
          <p>{t('cms.editor.conflictText')}</p>
          <ActionButton variant="default" onClick={onReload}>
            {t('cms.editor.reload')}
          </ActionButton>
        </Notice>
      ) : (
        Boolean(error) &&
        serverErrorPaths(error).length === 0 && <Notice tone="error">{t(messageFor(error))}</Notice>
      )}
      <PublishFailed {...publication} />
      <div className={styles.saveRow}>
        <span className={styles.muted}>{dirty ? t('cms.editor.unsaved') : status}</span>
        <ActionButton htmlType="submit" loading={saving} disabled={!dirty}>
          {t('cms.editor.save')}
        </ActionButton>
      </div>
    </footer>
  )
}

function messageFor(error: unknown) {
  const status = error instanceof ApiError ? error.status : 0
  if (status === 403) return 'cms.editor.forbidden'
  if (status === 404) return 'cms.collections.missing'
  return 'cms.editor.saveError'
}
