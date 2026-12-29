import { useTranslation } from 'react-i18next'
import type { FieldSpec, FieldType } from '../../cms/catalog'
import { fieldLabel, optionLabel } from '../../cms/labels'
import { SelectField } from '../ui/form/SelectField'
import { TextAreaField } from '../ui/form/TextAreaField'
import { TextField } from '../ui/form/TextField'
import { ToggleField } from '../ui/form/ToggleField'
import { AttachmentField } from './AttachmentField'
import { MediaField } from './MediaField'
import { useRules } from './rules'
import { SectionsField } from './SectionsField'

const INPUT_TYPES: Partial<Record<FieldType, 'date' | 'time' | 'email' | 'url' | 'tel'>> = {
  date: 'date',
  time: 'time',
  email: 'email',
  url: 'url',
  phone: 'tel',
}

interface BlockFieldProps {
  field: string
  spec: FieldSpec
  /** Posición del elemento, si el campo es de un elemento de la lista. */
  item?: number
}

/** Campo del formulario que corresponde a un campo del catálogo. */
export function BlockField({ field, spec, item }: BlockFieldProps) {
  const { t } = useTranslation()
  const rules = useRules()
  const inItem = item !== undefined
  const name = inItem ? [item, field] : field
  const label = fieldLabel(field)

  switch (spec.type) {
    case 'media':
      return (
        <MediaField
          name={name}
          path={inItem ? ['items', item, field] : [field]}
          label={label}
          max={spec.max ?? 12}
          required={spec.required ?? false}
        />
      )
    case 'file':
      return <AttachmentField name={field} label={label} />
    case 'select':
      return (
        <SelectField
          name={name}
          label={label}
          rules={rules(spec)}
          options={(spec.options ?? []).map((value) => ({ value, label: optionLabel(value) }))}
        />
      )
    case 'sections':
      return <SectionsField name={name} label={label} max={spec.max ?? 30} />
    case 'toggle':
      return <ToggleField name={name} label={label} />
    case 'textarea':
      return <TextAreaField name={name} label={label} rows={4} rules={rules(spec)} />
    case 'paragraphs':
      return (
        <TextAreaField
          name={name}
          label={label}
          hint={t('cms.paragraphs.hint')}
          rows={10}
          paragraphs
        />
      )
    default:
      return (
        <TextField
          name={name}
          label={label}
          type={INPUT_TYPES[spec.type] ?? 'text'}
          rules={rules(spec)}
        />
      )
  }
}
