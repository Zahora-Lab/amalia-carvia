import { Form, Input } from 'antd'
import type { Rule } from 'antd/es/form'
import type { ReactNode } from 'react'
import { FieldLabel } from './TextField'

interface TextAreaFieldProps {
  name: string
  label: ReactNode
  hint?: ReactNode
  rules?: Rule[]
  placeholder?: string
  rows?: number
}

/** Texto de varias líneas: `Form.Item` + `Input.TextArea`. */
export function TextAreaField({
  name,
  label,
  hint,
  rules,
  placeholder,
  rows = 5,
}: TextAreaFieldProps) {
  return (
    <Form.Item
      name={name}
      label={hint ? <FieldLabel label={label} hint={hint} /> : label}
      rules={rules}
    >
      <Input.TextArea rows={rows} placeholder={placeholder} style={{ resize: 'none' }} />
    </Form.Item>
  )
}
