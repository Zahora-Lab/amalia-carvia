import { App } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type Publication, usePublish } from '../../cms/api'

/** Avisa de si la web se está actualizando y permite reintentarlo si ha fallado. */
export function usePublication() {
  const { t } = useTranslation()
  const { message } = App.useApp()
  const publish = usePublish()
  const [failed, setFailed] = useState(false)

  const announce = (publication: Publication) => {
    setFailed(publication === 'failed')
    if (publication === 'started') void message.success(t('cms.editor.savedStarted'))
    if (publication === 'disabled') void message.success(t('cms.editor.savedDisabled'))
    if (publication === 'unneeded') void message.success(t('cms.editor.savedUnneeded'))
  }

  const retry = () =>
    publish.mutate(undefined, {
      onSuccess: ({ publication }) => {
        setFailed(publication === 'failed')
        if (publication === 'started') void message.success(t('cms.editor.publishStarted'))
      },
    })

  return { failed, announce, retry, retrying: publish.isPending }
}
