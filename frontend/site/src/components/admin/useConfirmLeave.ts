import { App } from 'antd'
import { useTranslation } from 'react-i18next'

/** Pregunta antes de perder cambios. Devuelve `true` si se puede seguir. */
export function useConfirmLeave(dirty: boolean) {
  const { t } = useTranslation()
  const { modal } = App.useApp()
  return async (): Promise<boolean> =>
    !dirty ||
    (await modal.confirm({
      title: t('cms.editor.leaveTitle'),
      content: t('cms.editor.leaveText'),
      okText: t('cms.editor.leave'),
      cancelText: t('cms.editor.stay'),
    }))
}
