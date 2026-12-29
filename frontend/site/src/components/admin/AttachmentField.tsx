import { Form } from 'antd'
import type { NamePath } from 'antd/es/form/interface'
import { useTranslation } from 'react-i18next'
import type { Attachment } from '../../cms/catalog'
import { FILE_ACCEPT, uploadAttachment } from '../../cms/upload'
import { IconAction } from '../ui/form/IconAction'
import { UploadButton } from '../ui/form/UploadButton'
import styles from './Admin.module.css'
import { useUpload } from './useUpload'

/** Un archivo adjunto (PDF, Word, Excel…). */
export function AttachmentField({ name, label }: { name: NamePath; label: string }) {
  return (
    <Form.Item name={name} label={label}>
      <AttachmentInput />
    </Form.Item>
  )
}

interface AttachmentInputProps {
  value?: Attachment | null
  onChange?: (value: Attachment | null) => void
}

function AttachmentInput({ value, onChange }: AttachmentInputProps) {
  const { t } = useTranslation()
  const { uploading, start } = useUpload(uploadAttachment, (file) => onChange?.(file))
  return (
    <div className={styles.stack}>
      {value && (
        <div className={styles.attachment}>
          <a href={value.url} target="_blank" rel="noopener noreferrer">
            {value.name}
          </a>
          <IconAction
            icon="delete"
            label={t('cms.file.remove')}
            danger
            onClick={() => onChange?.(null)}
          />
        </div>
      )}
      <UploadButton
        accept={FILE_ACCEPT}
        hint={t('cms.file.hint')}
        loading={uploading}
        onSelect={(files) => void start(files)}
      >
        {t(value ? 'cms.file.replace' : 'cms.file.add')}
      </UploadButton>
    </div>
  )
}
