import { App, Empty, Pagination, Segmented, Spin, Tag } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type StoredItem, useCollection, useRemoveItem } from '../../cms/api'
import { type CollectionName, collectionFields } from '../../cms/collections'
import { optionLabel } from '../../cms/labels'
import { shortDate } from '../../lib/news'
import { Notice } from '../ui/feedback/Notice'
import { ActionButton } from '../ui/form/ActionButton'
import { IconAction } from '../ui/form/IconAction'
import styles from './Admin.module.css'
import { CollectionEditor } from './CollectionEditor'
import { PublishFailed } from './PublishFailed'
import { useConfirmLeave } from './useConfirmLeave'
import { usePublication } from './usePublication'

const PAGE_SIZE = 20
const ALL = 'all'

interface CollectionPanelProps {
  name: CollectionName
  dirty: boolean
  onDirtyChange: (dirty: boolean) => void
}

/** Lista de noticias, actividades o documentos, y su formulario al abrir uno. */
export function CollectionPanel({ name, dirty, onDirtyChange }: CollectionPanelProps) {
  const { t } = useTranslation()
  const { message, modal } = App.useApp()
  const confirmLeave = useConfirmLeave(dirty)
  const publication = usePublication()
  const [editing, setEditing] = useState<StoredItem | 'new' | null>(null)
  const [type, setType] = useState(ALL)
  const [page, setPage] = useState(1)
  const { data = [], isPending, isError, refetch } = useCollection(name)
  const remove = useRemoveItem(name)

  if (editing) {
    const close = () => {
      onDirtyChange(false)
      setEditing(null)
      void refetch()
    }
    return (
      <CollectionEditor
        name={name}
        initial={editing === 'new' ? undefined : editing}
        dirty={dirty}
        onDirtyChange={onDirtyChange}
        onClose={() => void confirmLeave().then((leave) => leave && close())}
        onReload={close}
      />
    )
  }

  const options = collectionFields(name).type?.options
  const items = type === ALL ? data : data.filter((item) => item.content.type === type)
  // Al borrar el último de una página, se vuelve a la anterior.
  const current = Math.min(page, Math.max(1, Math.ceil(items.length / PAGE_SIZE)))

  const confirmRemove = (item: StoredItem) =>
    modal.confirm({
      title: t('cms.items.removeTitle', { title: String(item.content.title) }),
      content: t('cms.collections.removeText'),
      okText: t('cms.items.remove'),
      okButtonProps: { danger: true },
      cancelText: t('common.cancel'),
      onOk: () =>
        remove
          .mutateAsync(item)
          .then((result) => {
            publication.announce(result.publication)
            if (result.file_left) void message.warning(t('cms.collections.fileLeft'), 12)
          })
          .catch(() => void message.error(t('cms.collections.removeError'))),
    })

  return (
    <section className={styles.editor}>
      <header className={styles.blockHead}>
        <div>
          <h2 className={styles.title}>{t(`cms.collections.${name}.title`)}</h2>
          <p className={styles.muted}>{t(`cms.collections.${name}.help`)}</p>
        </div>
        <ActionButton icon="add" onClick={() => setEditing('new')}>
          {t(`cms.collections.${name}.add`)}
        </ActionButton>
      </header>

      <PublishFailed {...publication} />
      {options && (
        <div className={styles.filter}>
          <Segmented
            aria-label={t('cms.collections.filter')}
            value={type}
            onChange={(value) => {
              setType(value)
              setPage(1)
            }}
            options={[
              { value: ALL, label: t('cms.collections.all') },
              ...options.map((value) => ({ value, label: optionLabel(value) })),
            ]}
          />
        </div>
      )}

      {isPending ? (
        <div className={styles.center}>
          <Spin size="large" />
        </div>
      ) : isError ? (
        <Notice tone="error" title={t('cms.collections.loadError')}>
          <ActionButton variant="default" onClick={() => void refetch()}>
            {t('cms.editor.retry')}
          </ActionButton>
        </Notice>
      ) : items.length === 0 ? (
        <Empty description={t('cms.collections.empty')} image={Empty.PRESENTED_IMAGE_SIMPLE} />
      ) : (
        <ul className={styles.rows}>
          {items.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE).map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              onEdit={() => setEditing(item)}
              onRemove={() => confirmRemove(item)}
            />
          ))}
        </ul>
      )}
      <Pagination
        align="center"
        hideOnSinglePage
        current={current}
        pageSize={PAGE_SIZE}
        total={items.length}
        showSizeChanger={false}
        onChange={setPage}
      />
    </section>
  )
}

interface ItemRowProps {
  item: StoredItem
  onEdit: () => void
  onRemove: () => void
}

function ItemRow({ item, onEdit, onRemove }: ItemRowProps) {
  const { t } = useTranslation()
  const content = item.content as Partial<Record<string, string>> & { featured?: boolean }
  const day = content.day || content.published_on || content.document_date
  return (
    <li>
      <div className={styles.grow}>
        <span className={styles.itemLabel}>
          {content.title}
          {content.type && <Tag color="purple">{optionLabel(content.type)}</Tag>}
          {content.featured && <Tag color="gold">{t('cms.items.featured')}</Tag>}
          {item.hidden && <Tag>{t('cms.items.hidden')}</Tag>}
        </span>
        {day && (
          <p className={styles.muted}>
            {[shortDate(day), content.start_time].filter(Boolean).join(' · ')}
          </p>
        )}
      </div>
      <div className={styles.rowActions}>
        <IconAction
          icon="edit"
          label={`${t('cms.collections.edit')}: ${content.title}`}
          onClick={onEdit}
        />
        <IconAction
          icon="delete"
          label={`${t('cms.items.remove')}: ${content.title}`}
          danger
          onClick={onRemove}
        />
      </div>
    </li>
  )
}
