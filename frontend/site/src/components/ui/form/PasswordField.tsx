import { Form, Input } from 'antd'
import type { Rule } from 'antd/es/form'
import type { ReactNode } from 'react'

interface PasswordFieldProps {
  name: string
  label: ReactNode
  rules?: Rule[]
  /** Campos de los que depende la validación (repetir la contraseña). */
  dependencies?: string[]
}

/** Contraseña nueva, con botón para verla: `Form.Item` + `Input.Password`. */
export function PasswordField({ name, label, rules, dependencies }: PasswordFieldProps) {
  return (
    <Form.Item
      name={name}
      label={label}
      rules={rules}
      dependencies={dependencies}
      validateTrigger="onBlur"
    >
      <Input.Password autoComplete="new-password" />
    </Form.Item>
  )
}
