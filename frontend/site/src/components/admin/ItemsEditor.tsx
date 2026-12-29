import { App, Collapse, Empty, Form, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { type BlockSpec, emptyValues } from '../../cms/catalog'
import { ActionButton } from '../ui/form/ActionButton'
import { IconAction } from '../ui/form/IconAction'
import { ToggleField } from '../ui/form/ToggleField'
import styles from './Admin.module.css'
import { BlockField } from './BlockField'

interface ItemsEditorProps {
  spec: NonNullable<BlockSpec['items']>
  /** Ids de los elementos desplegados. */
  open: string[]
  onOpenChange: (ids: string[]) => void
}

interface ItemSummary {
  id?: string
  hidden?: boolean
  featured?: boolean
  title?: string
  name?: string
  label?: string
  day?: string
}

/** Lista de elementos de un bloque (noticias, eventos…): editar, ordenar, ocultar y borrar. */
export function ItemsEditor({ spec, open, onOpenChange }: ItemsEditorProps) {
  const { t } = useTranslation()
  const { modal } = App.useApp()
  const items: ItemSummary[] = Form.useWatch('items', { preserve: true }) ?? []
  const titleOf = (item?: ItemSummary) =>
    item?.title || item?.name || item?.label || t('cms.items.untitled')

  return (
    <Form.List name="items">
      {(fields, { add, remove, move }) => {
        const create = () => {
          const id = crypto.randomUUID()
          add({ id, hidden: false, ...emptyValues(spec.fields) }, spec.newFirst ? 0 : undefined)
          onOpenChange([id])
        }
        const confirmRemove = (name: number, title: string) =>
          modal.confirm({
            title: t('cms.items.removeTitle', { title }),
            content: t('cms.items.removeText'),
            okText: t('cms.items.remove'),
            okButtonProps: { danger: true },
            cancelText: t('common.cancel'),
            onOk: () => remove(name),
          })

        return (
          <section className={styles.stack}>
            <div className={styles.itemsHead}>
              <h3 className={styles.subtitle}>{t('cms.items.title')}</h3>
              {spec.canAdd && fields.length < spec.max && (
                <ActionButton variant="default" icon="add" onClick={create}>
                  {t('cms.items.add')}
                </ActionButton>
              )}
            </div>
            {fields.length === 0 ? (
              <Empty description={t('cms.items.empty')} image={Empty.PRESENTED_IMAGE_SIMPLE} />
            ) : (
              <Collapse
                activeKey={open}
                onChange={(keys) => onOpenChange([keys].flat().map(String))}
                items={fields.map((field, index) => {
                  const item = items[field.name]
                  const title = titleOf(item)
                  return {
                    key: item?.id ?? field.key,
                    // Los campos plegados también se validan y se envían.
                    forceRender: true,
                    label: (
                      <span className={styles.itemLabel}>
                        <span>{title}</span>
                        {item?.day && <span className={styles.muted}>{item.day}</span>}
                        {item?.featured && <Tag color="gold">{t('cms.items.featured')}</Tag>}
                        {item?.hidden && <Tag>{t('cms.items.hidden')}</Tag>}
                      </span>
                    ),
                    extra: (
                      // biome-ignore lint/a11y/noStaticElementInteractions: solo evita que el clic pliegue el panel
                      // biome-ignore lint/a11y/useKeyWithClickEvents: los botones de dentro ya responden al teclado
                      <span onClick={(event) => event.stopPropagation()}>
                        <IconAction
                          icon="arrow_upward"
                          label={`${t('cms.items.up')}: ${title}`}
                          disabled={index === 0}
                          onClick={() => move(index, index - 1)}
                        />
                        <IconAction
                          icon="arrow_downward"
                          label={`${t('cms.items.down')}: ${title}`}
                          disabled={index === fields.length - 1}
                          onClick={() => move(index, index + 1)}
                        />
                        {spec.canAdd && (
                          <IconAction
                            icon="delete"
                            label={`${t('cms.items.remove')}: ${title}`}
                            danger
                            onClick={() => confirmRemove(field.name, title)}
                          />
                        )}
                      </span>
                    ),
                    children: (
                      <>
                        <ToggleField
                          name={[field.name, 'hidden']}
                          label={t('cms.editor.visible')}
                          inverted
                        />
                        {Object.entries(spec.fields).map(([name, fieldSpec]) => (
                          <BlockField key={name} field={name} spec={fieldSpec} item={field.name} />
                        ))}
                      </>
                    ),
                  }
                })}
              />
            )}
          </section>
        )
      }}
    </Form.List>
  )
}
