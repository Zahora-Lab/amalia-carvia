import { Upload } from 'antd'
import type { ReactNode } from 'react'
import { ActionButton } from './ActionButton'
import styles from './fields.module.css'

interface UploadButtonProps {
  children: ReactNode
  hint: ReactNode
  /** Extensiones admitidas, separadas por comas. */
  accept: string
  multiple?: boolean
  loading: boolean
  onSelect: (files: File[]) => void
}

/** Botón para elegir archivos: `Upload` de Ant Design sin su lista ni su subida automática. */
export function UploadButton({
  children,
  hint,
  accept,
  multiple = false,
  loading,
  onSelect,
}: UploadButtonProps) {
  return (
    <div className={styles.upload}>
      <Upload
        accept={accept}
        multiple={multiple}
        showUploadList={false}
        disabled={loading}
        beforeUpload={(file, files) => {
          // Se llama una vez por archivo: la selección entera se entrega con el primero.
          if (file === files[0]) onSelect(files)
          return Upload.LIST_IGNORE
        }}
      >
        <ActionButton variant="default" icon="upload" loading={loading}>
          {children}
        </ActionButton>
      </Upload>
      <span className={styles.hint}>{hint}</span>
    </div>
  )
}
