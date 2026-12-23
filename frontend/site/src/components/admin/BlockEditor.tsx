import { reportError } from '@repo/shared'
import { ApiError } from '@repo/shared/api'
import { App, Form, Tag } from 'antd'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type Publication, type StoredBlock, usePublish, useSaveBlock } from '../../cms/api'
import { type BlockId, CATALOG, completeContent } from '../../cms/catalog'
import { defaultContent } from '../../cms/defaults'
import { blockHelp, blockTitle } from '../../cms/labels'
import { Notice } from '../ui/feedback/Notice'
import { ActionButton } from '../ui/form/ActionButton'
import { FormShell } from '../ui/form/FormShell'
import { ToggleField } from '../ui/form/ToggleField'
import styles from './Admin.module.css'
import { BlockField } from './BlockField'
import { cleanContent, formatDate, serverErrorPaths } from './content'
import { ItemsEditor } from './ItemsEditor'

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
  const [publishFailed, setPublishFailed] = useState(false)
  const save = useSaveBlock()
  const publish = usePublish()
  const spec = CATALOG[id]
  const conflict = save.error instanceof ApiError && save.error.code === 'stale_version'

  const forbidden = save.error instanceof ApiError && save.error.status === 403

  // Al cambiar lo guardado (tras guardar o recargar), el formulario parte de la versión nueva.
  useEffect(() => {
    const content = stored ? completeContent(id, stored.content) : defaultContent(id)
    form.setFieldsValue({ ...content, hidden: stored?.hidden ?? false })
  }, [form, id, stored])

  const announce = (publication: Publication) => {
    setPublishFailed(publication === 'failed')
    if (publication === 'started') void message.success(t('cms.editor.savedStarted'))
    if (publication === 'disabled') void message.success(t('cms.editor.savedDisabled'))
  }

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
        onSuccess: ({ publication }) => {
          onDirtyChange(false)
          announce(publication)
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

  const retryPublish = () =>
    publish.mutate(undefined, {
      onSuccess: ({ publication }) => {
        setPublishFailed(publication === 'failed')
        if (publication === 'started') void message.success(t('cms.editor.publishStarted'))
      },
    })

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

      <footer className={styles.saveBar}>
        {conflict && (
          <Notice tone="error" title={t('cms.editor.conflictTitle')}>
            <p>{t('cms.editor.conflictText')}</p>
            <ActionButton variant="default" onClick={onReload}>
              {t('cms.editor.reload')}
            </ActionButton>
          </Notice>
        )}
        {save.isError && !conflict && serverErrorPaths(save.error).length === 0 && (
          <Notice tone="error">
            {t(forbidden ? 'cms.editor.forbidden' : 'cms.editor.saveError')}
          </Notice>
        )}
        {publishFailed && (
          <Notice tone="error" title={t('cms.editor.savedFailed')}>
            <ActionButton variant="default" loading={publish.isPending} onClick={retryPublish}>
              {t('cms.editor.retryPublish')}
            </ActionButton>
          </Notice>
        )}
        <div className={styles.saveRow}>
          <span className={styles.muted}>
            {dirty
              ? t('cms.editor.unsaved')
              : stored
                ? t('cms.editor.lastSaved', { date: formatDate(stored.updated_at) })
                : t('cms.editor.neverSaved')}
          </span>
          <ActionButton htmlType="submit" loading={save.isPending} disabled={!dirty}>
            {t('cms.editor.save')}
          </ActionButton>
        </div>
      </footer>
    </FormShell>
  )
}
