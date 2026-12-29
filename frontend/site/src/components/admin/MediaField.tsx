import { Form } from 'antd'
import type { NamePath } from 'antd/es/form/interface'
import { useTranslation } from 'react-i18next'
import type { MediaItem } from '../../cms/catalog'
import { MEDIA_ACCEPT, uploadMedia } from '../../cms/upload'
import { IconAction } from '../ui/form/IconAction'
import { TextField } from '../ui/form/TextField'
import { UploadButton } from '../ui/form/UploadButton'
import styles from './Admin.module.css'
import { useRules } from './rules'
import { useUpload } from './useUpload'

interface MediaFieldProps {
  /** Nombre relativo a la lista que lo contiene (si la hay). */
  name: NamePath
  /** Ruta completa en el formulario, para leer las miniaturas. */
  path: (string | number)[]
  label: string
  max: number
  required: boolean
}

/** Fotos y vídeos: subir, describir, ordenar y quitar. */
export function MediaField({ name, path, label, max, required }: MediaFieldProps) {
  const { t } = useTranslation()
  return (
    <Form.Item label={label}>
      <Form.List
        name={name as string}
        rules={[
          {
            validator: async (_, items: MediaItem[] = []) => {
              if (required && items.length === 0) throw new Error(t('cms.rules.media'))
              if (items.length > max) throw new Error(t('cms.rules.max', { max }))
            },
          },
        ]}
      >
        {(fields, { add, remove, move }, { errors }) => (
          <div className={styles.stack}>
            {fields.map((field, index) => (
              <MediaRow
                key={field.key}
                name={field.name}
                path={[...path, field.name]}
                first={index === 0}
                last={index === fields.length - 1}
                onMove={(step) => move(index, index + step)}
                onRemove={() => remove(field.name)}
              />
            ))}
            <MediaUpload onUploaded={(item) => add(item)} />
            <Form.ErrorList errors={errors} />
          </div>
        )}
      </Form.List>
    </Form.Item>
  )
}

function MediaUpload({ onUploaded }: { onUploaded: (item: MediaItem) => void }) {
  const { t } = useTranslation()
  const { uploading, start } = useUpload(uploadMedia, onUploaded)
  return (
    <UploadButton
      multiple
      accept={MEDIA_ACCEPT}
      hint={t('cms.media.hint')}
      loading={uploading}
      onSelect={(files) => void start(files)}
    >
      {t('cms.media.add')}
    </UploadButton>
  )
}

interface MediaRowProps {
  name: number
  path: (string | number)[]
  first: boolean
  last: boolean
  onMove: (step: 1 | -1) => void
  onRemove: () => void
}

function MediaRow({ name, path, first, last, onMove, onRemove }: MediaRowProps) {
  const { t } = useTranslation()
  const rules = useRules()
  const item = Form.useWatch<MediaItem | undefined>(path, { preserve: true })
  return (
    <div className={styles.media}>
      <div className={styles.thumb}>
        {item?.type === 'video' ? (
          <video src={item.src} muted preload="metadata" />
        ) : (
          <img src={item?.src} alt="" referrerPolicy="no-referrer" />
        )}
      </div>
      <div className={styles.grow}>
        <TextField
          name={[name, 'alt']}
          label={t('cms.media.alt')}
          hint={t('cms.media.altHint')}
          rules={rules({ type: 'text', required: true })}
        />
        <div className={styles.columns}>
          <TextField
            name={[name, 'title']}
            label={t('cms.media.caption')}
            rules={rules({ type: 'text' })}
          />
          <TextField
            name={[name, 'subtitle']}
            label={t('cms.media.subtitle')}
            rules={rules({ type: 'text' })}
          />
        </div>
      </div>
      <div className={styles.rowActions}>
        <IconAction
          icon="arrow_upward"
          label={t('cms.items.up')}
          disabled={first}
          onClick={() => onMove(-1)}
        />
        <IconAction
          icon="arrow_downward"
          label={t('cms.items.down')}
          disabled={last}
          onClick={() => onMove(1)}
        />
        <IconAction icon="delete" label={t('cms.media.remove')} danger onClick={onRemove} />
      </div>
    </div>
  )
}
