import { reportError } from '@repo/shared'
import { ApiError } from '@repo/shared/api'
import { App, Form, Tag } from 'antd'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type StoredBlock, useSaveBlock } from '../../cms/api'
import { type BlockId, CATALOG, completeContent } from '../../cms/catalog'
import { defaultContent } from '../../cms/defaults'
import { blockHelp, blockTitle } from '../../cms/labels'
import { FormShell } from '../ui/form/FormShell'
import { ToggleField } from '../ui/form/ToggleField'
import styles from './Admin.module.css'
import { BlockField } from './BlockField'
import { cleanContent, formatDate, serverErrorPaths } from './content'
import { ItemsEditor } from './ItemsEditor'
import { SaveBar } from './SaveBar'
import { usePublication } from './usePublication'

type Values = Record<string, unknown> & { hidden: boolean; items?: { id: string }[] }

interface BlockEditorProps {
  id: BlockId
  /** Lo guardado, o `undefined` si el bloque conserva su contenido inicial. */
  stored?: StoredBlock
  dirty: boolean
  onDirtyChange: (dirty: boolean) => void
  onReload: () => void
}

/** Formulario de un bloque: todos sus campos y elementos se guardan y publican a la vez. */
export function BlockEditor({ id, stored, dirty, onDirtyChange, onReload }: BlockEditorProps) {
  const { t } = useTranslation()
  const { message } = App.useApp()
  const [form] = Form.useForm<Values>()
  const [open, setOpen] = useState<string[]>([])
  const save = useSaveBlock()
  const publication = usePublication()
  const spec = CATALOG[id]

  // Al cambiar lo guardado (tras guardar o recargar), el formulario parte de la versión nueva.
  useEffect(() => {
    const content = stored ? completeContent(id, stored.content) : defaultContent(id)
    form.setFieldsValue({ ...content, hidden: stored?.hidden ?? false })
  }, [form, id, stored])

  /** Despliega los elementos con errores: plegados, no se vería qué falta. */
  const showErrors = (paths: (string | number)[][]) => {
    const items = form.getFieldValue('items') as { id: string }[] | undefined
    const ids = paths.flatMap(([list, index]) => {
      const item = list === 'items' ? items?.[Number(index)] : undefined
      return item ? [item.id] : []
    })
    setOpen((current) => [...new Set([...current, ...ids])])
    void message.error(t('cms.editor.invalid'))
  }

  const handleFinish = () => {
    // Todos los valores, también los que no tienen campo propio (los ids de los elementos).
    const { hidden, ...content } = form.getFieldsValue(true) as Values
    save.mutate(
      { id, content: cleanContent(content), hidden, version: stored?.version ?? 0 },
      {
        onSuccess: (result) => {
          onDirtyChange(false)
          publication.announce(result.publication)
        },
        onError: (error) => {
          const paths = serverErrorPaths(error)
          if (paths.length > 0) {
            form.setFields(
              paths.map((name) => ({
                name: name as never,
                errors: [t('cms.editor.invalidField')],
              })),
            )
            showErrors(paths)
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
      name="bloque"
      onFinish={handleFinish}
      onFinishFailed={showErrors}
      onValuesChange={() => onDirtyChange(true)}
      className={styles.editor}
    >
      <header className={styles.blockHead}>
        <div>
          <h2 className={styles.title}>{blockTitle(id)}</h2>
          <p className={styles.muted}>{blockHelp(id)}</p>
        </div>
        <Tag>{t(`cms.types.${spec.type}`)}</Tag>
      </header>

      <ToggleField name="hidden" label={t('cms.editor.visible')} inverted />
      {Object.entries(spec.fields).map(([name, field]) => (
        <BlockField key={name} field={name} spec={field} />
      ))}
      {spec.items && <ItemsEditor spec={spec.items} open={open} onOpenChange={setOpen} />}

      <SaveBar
        dirty={dirty}
        saving={save.isPending}
        status={
          stored
            ? t('cms.editor.lastSaved', { date: formatDate(stored.updated_at) })
            : t('cms.editor.neverSaved')
        }
        error={save.error}
        conflictTitle={t('cms.editor.conflictTitle')}
        onReload={onReload}
        publication={publication}
      />
    </FormShell>
  )
}
