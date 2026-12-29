import { useTranslation } from 'react-i18next'
import { Notice } from '../ui/feedback/Notice'
import { ActionButton } from '../ui/form/ActionButton'
import type { usePublication } from './usePublication'

/** Se ha guardado, pero la web no se ha podido actualizar. */
export function PublishFailed({ failed, retry, retrying }: ReturnType<typeof usePublication>) {
  const { t } = useTranslation()
  if (!failed) return null
  return (
    <Notice tone="error" title={t('cms.editor.savedFailed')}>
      <ActionButton variant="default" loading={retrying} onClick={retry}>
        {t('cms.editor.retryPublish')}
      </ActionButton>
    </Notice>
  )
}
