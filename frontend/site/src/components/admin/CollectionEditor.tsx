import { reportError } from '@repo/shared'
import { ApiError } from '@repo/shared/api'
import { App, Form } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type StoredItem, useSaveItem } from '../../cms/api'
import { emptyValues } from '../../cms/catalog'
import { type CollectionName, collectionFields, INTERNAL } from '../../cms/collections'
import { ActionButton } from '../ui/form/ActionButton'
import { FormShell } from '../ui/form/FormShell'
import { ToggleField } from '../ui/form/ToggleField'
import styles from './Admin.module.css'
import { BlockField } from './BlockField'
import { cleanContent, formatDate, serverErrorPaths, today } from './content'
import { SaveBar } from './SaveBar'
import { usePublication } from './usePublication'

type Values = Record<string, unknown> & { hidden: boolean }

interface CollectionEditorProps {
  name: CollectionName
  /** Lo que se edita, o `undefined` para crear uno nuevo. */
  initial?: StoredItem
  dirty: boolean
  onDirtyChange: (dirty: boolean) => void
  onClose: () => void
  onReload: () => void
}

/** Formulario de una noticia, una actividad o un documento. */
export function CollectionEditor({
  name,
  initial,
  dirty,
  onDirtyChange,
  onClose,
  onReload,
}: CollectionEditorProps) {
  const { t } = useTranslation()
  const { message } = App.useApp()
  const [form] = Form.useForm<Values>()
  // Tras el primer guardado, un elemento nuevo pasa a ser el guardado.
  const [item, setItem] = useState(initial)
  const save = useSaveItem(name)
  const publication = usePublication()
  const type = Form.useWatch('type', form)
  const fields = collectionFields(name)

  const showInvalid = () => void message.error(t('cms.editor.invalid'))

  const handleFinish = () => {
    const { hidden, ...content } = form.getFieldsValue(true) as Values
    save.mutate(
      { item, content: cleanContent(content), hidden },
      {
        onSuccess: (result) => {
          setItem(result.item)
          form.setFieldsValue({ ...result.item.content, hidden: result.item.hidden })
          onDirtyChange(false)
          publication.announce(result.publication)
          if (result.file_left) void message.warning(t('cms.collections.fileLeft'), 12)
        },
        onError: (error) => {
          const paths = serverErrorPaths(error)
          if (paths.length > 0) {
            form.setFields(
              paths.map((path) => ({
                name: path as never,
                errors: [t('cms.editor.invalidField')],
              })),
            )
            showInvalid()
          } else if (!(error instanceof ApiError)) {
            reportError(error)
          }
        },
      },
    )
  }

  return (
    <FormShell<Values>
      form={form}
      name="elemento"
      initialValues={{
        ...emptyValues(fields),
        ...(name === 'news' ? { published_on: today() } : {}),
        ...initial?.content,
        hidden: initial?.hidden ?? false,
      }}
      onFinish={handleFinish}
      onFinishFailed={showInvalid}
      onValuesChange={() => onDirtyChange(true)}
      className={styles.editor}
    >
      <header className={styles.blockHead}>
        <h2 className={styles.title}>
          {item ? String(item.content.title) : t(`cms.collections.${name}.add`)}
        </h2>
        <ActionButton variant="text" onClick={onClose}>
          {t('cms.collections.back')}
        </ActionButton>
      </header>

      {type !== INTERNAL && <ToggleField name="hidden" label={t('cms.editor.visible')} inverted />}
      {Object.entries(fields).map(([field, spec]) => (
        <BlockField key={field} field={field} spec={spec} />
      ))}

      <SaveBar
        dirty={dirty}
        saving={save.isPending}
        status={
          item
            ? t('cms.editor.lastSaved', { date: formatDate(item.updated_at) })
            : t('cms.collections.newItem')
        }
        error={save.error}
        conflictTitle={t('cms.collections.conflictTitle')}
        onReload={onReload}
        publication={publication}
      />
    </FormShell>
  )
}
