import { Form } from 'antd'
import { useTranslation } from 'react-i18next'
import { useAttachmentUrl } from '../../cms/api'
import type { Attachment } from '../../cms/catalog'
import { bucketFor, INTERNAL } from '../../cms/collections'
import { FILE_ACCEPT, uploadAttachment } from '../../cms/upload'
import { IconAction } from '../ui/form/IconAction'
import { UploadButton } from '../ui/form/UploadButton'
import styles from './Admin.module.css'
import { useUpload } from './useUpload'

/** Archivo de un documento (PDF, Word, Excel…). El tipo decide si va al bucket público. */
export function AttachmentField({ name, label }: { name: string; label: string }) {
  const { t } = useTranslation()
  const type = Form.useWatch<string | undefined>('type')
  return (
    <Form.Item
      name={name}
      label={label}
      dependencies={['type']}
      rules={[
        ({ getFieldValue }) => ({
          validator: async (_, file?: Attachment | null) => {
            if (file && file.bucket !== bucketFor(getFieldValue('type'))) {
              throw new Error(t('cms.file.wrongPlace'))
            }
          },
        }),
      ]}
    >
      <AttachmentInput type={type} />
    </Form.Item>
  )
}

interface AttachmentInputProps {
  type?: string
  value?: Attachment | null
  onChange?: (value: Attachment | null) => void
}

function AttachmentInput({ type, value, onChange }: AttachmentInputProps) {
  const { t } = useTranslation()
  const { uploading, start } = useUpload(
    (file) => uploadAttachment(file, bucketFor(type ?? '')),
    (file) => onChange?.(file),
  )
  return (
    <div className={styles.stack}>
      {value && (
        <div className={styles.attachment}>
          <AttachmentLink file={value} />
          <IconAction
            icon="delete"
            label={t('cms.file.remove')}
            danger
            onClick={() => onChange?.(null)}
          />
        </div>
      )}
      {type ? (
        <UploadButton
          accept={FILE_ACCEPT}
          hint={t('cms.file.hint')}
          loading={uploading}
          onSelect={(files) => void start(files)}
        >
          {t(value ? 'cms.file.replace' : 'cms.file.add')}
        </UploadButton>
      ) : (
        <span className={styles.muted}>{t('cms.file.typeFirst')}</span>
      )}
      {type === INTERNAL && <span className={styles.muted}>{t('cms.file.private')}</span>}
    </div>
  )
}

function AttachmentLink({ file }: { file: Attachment }) {
  const { t } = useTranslation()
  const { data: url, isError } = useAttachmentUrl(file)
  return (
    <span>
      {url ? (
        <a href={url} target="_blank" rel="noopener noreferrer">
          {file.name}
        </a>
      ) : (
        file.name
      )}
      {isError && <span className={styles.muted}> · {t('cms.file.openError')}</span>}
    </span>
  )
}
