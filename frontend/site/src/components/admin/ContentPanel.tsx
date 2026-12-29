import { Form, Spin } from 'antd'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useBlocks } from '../../cms/api'
import { BLOCK_IDS, type BlockId, type BlockSpec, CATALOG } from '../../cms/catalog'
import { blockTitle } from '../../cms/labels'
import { Notice } from '../ui/feedback/Notice'
import { ActionButton } from '../ui/form/ActionButton'
import { SelectField } from '../ui/form/SelectField'
import styles from './Admin.module.css'
import { BlockEditor } from './BlockEditor'
import { useConfirmLeave } from './useConfirmLeave'

const PAGES = ['inicio', 'nosotras', 'contacto'] as const
type Page = BlockSpec['page']

const blocksOf = (page: Page) => BLOCK_IDS.filter((id) => CATALOG[id].page === page)

interface PickerValues {
  page: Page
  block: BlockId
}

interface ContentPanelProps {
  dirty: boolean
  onDirtyChange: (dirty: boolean) => void
}

/** Elegir página y bloque, y editarlo. */
export function ContentPanel({ dirty, onDirtyChange }: ContentPanelProps) {
  const { t } = useTranslation()
  const confirmLeave = useConfirmLeave(dirty)
  const [picker] = Form.useForm<PickerValues>()
  const [selected, setSelected] = useState<PickerValues>({ page: 'inicio', block: 'home.hero' })
  const { data, isError, isFetching, refetch } = useBlocks()

  const reload = () => {
    onDirtyChange(false)
    void refetch()
  }

  const handlePick = async (change: Partial<PickerValues>) => {
    const page = change.page ?? selected.page
    const block = change.block ?? blocksOf(page)[0] ?? selected.block
    if (await confirmLeave()) {
      setSelected({ page, block })
      picker.setFieldsValue({ page, block })
      reload()
    } else {
      picker.setFieldsValue(selected)
    }
  }

  return (
    <>
      <Form<PickerValues>
        form={picker}
        layout="vertical"
        initialValues={selected}
        onValuesChange={(change) => void handlePick(change)}
        className={styles.picker}
      >
        <SelectField
          name="page"
          label={t('cms.picker.page')}
          options={PAGES.map((page) => ({ value: page, label: t(`cms.pages.${page}`) }))}
        />
        <SelectField
          name="block"
          label={t('cms.picker.block')}
          options={blocksOf(selected.page).map((id) => ({ value: id, label: blockTitle(id) }))}
        />
      </Form>

      {isFetching ? (
        <div className={styles.center}>
          <Spin size="large" />
        </div>
      ) : isError ? (
        <Notice tone="error" title={t('cms.editor.loadError')}>
          <ActionButton variant="default" onClick={reload}>
            {t('cms.editor.retry')}
          </ActionButton>
        </Notice>
      ) : (
        <BlockEditor
          key={selected.block}
          id={selected.block}
          stored={data?.find((block) => block.id === selected.block)}
          dirty={dirty}
          onDirtyChange={onDirtyChange}
          onReload={reload}
        />
      )}
    </>
  )
}
