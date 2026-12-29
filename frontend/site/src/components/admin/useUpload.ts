import { reportError } from '@repo/shared'
import { App } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { UploadError } from '../../cms/upload'

/** Sube varios archivos seguidos, entrega cada uno al terminar y avisa de los que fallan. */
export function useUpload<Result>(
  send: (file: File) => Promise<Result>,
  onUploaded: (result: Result) => void,
) {
  const { t } = useTranslation()
  const { message } = App.useApp()
  const [uploading, setUploading] = useState(false)

  const start = async (files: File[]) => {
    setUploading(true)
    for (const file of files) {
      try {
        onUploaded(await send(file))
      } catch (error) {
        const problem = error instanceof UploadError ? error.problem : 'failed'
        if (problem === 'failed') reportError(error)
        void message.error(t(`cms.upload.${problem}`, { name: file.name }))
      }
    }
    setUploading(false)
  }

  return { uploading, start }
}
