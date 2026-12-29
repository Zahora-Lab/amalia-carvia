import { Form } from 'antd'
import type { NamePath } from 'antd/es/form/interface'
import { useTranslation } from 'react-i18next'
import { ActionButton } from '../ui/form/ActionButton'
import { IconAction } from '../ui/form/IconAction'
import { TextAreaField } from '../ui/form/TextAreaField'
import { TextField } from '../ui/form/TextField'
import styles from './Admin.module.css'
import { useRules } from './rules'

interface SectionsFieldProps {
  name: NamePath
  label: string
  max: number
}

/** Apartados de un documento: título y texto. */
export function SectionsField({ name, label, max }: SectionsFieldProps) {
  const { t } = useTranslation()
  const rules = useRules()
  return (
    <Form.Item label={label}>
      <Form.List name={name as string}>
        {(fields, { add, remove }) => (
          <div className={styles.stack}>
            {fields.map((field) => (
              <div key={field.key} className={styles.media}>
                <div className={styles.grow}>
                  <TextField
                    name={[field.name, 'heading']}
                    label={t('cms.sections.heading')}
                    rules={rules({ type: 'text', required: true })}
                  />
                  <TextAreaField
                    name={[field.name, 'body']}
                    label={t('cms.sections.body')}
                    rows={3}
                    rules={rules({ type: 'textarea' })}
                  />
                </div>
                <IconAction
                  icon="delete"
                  label={t('cms.sections.remove')}
                  danger
                  onClick={() => remove(field.name)}
                />
              </div>
            ))}
            {fields.length < max && (
              <div>
                <ActionButton
                  variant="default"
                  icon="add"
                  onClick={() => add({ heading: '', body: '' })}
                >
                  {t('cms.sections.add')}
                </ActionButton>
              </div>
            )}
          </div>
        )}
      </Form.List>
    </Form.Item>
  )
}
