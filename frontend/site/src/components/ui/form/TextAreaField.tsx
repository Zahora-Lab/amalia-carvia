import { Form, Input } from 'antd'
import type { Rule } from 'antd/es/form'
import type { NamePath } from 'antd/es/form/interface'
import type { ChangeEvent, ReactNode } from 'react'
import { FieldLabel } from './TextField'

interface TextAreaFieldProps {
  name: NamePath
  label: ReactNode
  hint?: ReactNode
  rules?: Rule[]
  placeholder?: string
  rows?: number
  /** Lista de párrafos en lugar de un único texto: se separan con una línea en blanco. */
  paragraphs?: boolean
}

const PARAGRAPHS = {
  getValueProps: (value: string[] = []) => ({ value: value.join('\n\n') }),
  getValueFromEvent: (event: ChangeEvent<HTMLTextAreaElement>) => event.target.value.split('\n\n'),
}

/** Texto de varias líneas: `Form.Item` + `Input.TextArea`. */
export function TextAreaField({
  name,
  label,
  hint,
  rules,
  placeholder,
  rows = 5,
  paragraphs = false,
}: TextAreaFieldProps) {
  return (
    <Form.Item
      name={name}
      label={hint ? <FieldLabel label={label} hint={hint} /> : label}
      rules={rules}
      {...(paragraphs ? PARAGRAPHS : {})}
    >
      <Input.TextArea rows={rows} placeholder={placeholder} style={{ resize: 'none' }} />
    </Form.Item>
  )
}
