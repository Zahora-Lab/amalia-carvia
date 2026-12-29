import { Form, Select } from 'antd'
import type { Rule } from 'antd/es/form'
import type { NamePath } from 'antd/es/form/interface'
import type { ReactNode } from 'react'
import { MaterialIcon } from '../icons/MaterialIcon'
import styles from './fields.module.css'

interface SelectFieldProps {
  name: NamePath
  label: ReactNode
  options: { value: string; label: string }[]
  rules?: Rule[]
  placeholder?: string
  icon?: string
}

/** Desplegable de una opción: `Form.Item` + `Select`. */
export function SelectField({ name, label, options, rules, placeholder, icon }: SelectFieldProps) {
  return (
    <Form.Item name={name} label={label} rules={rules}>
      <Select
        options={options}
        placeholder={placeholder}
        prefix={icon ? <MaterialIcon name={icon} className={styles.prefix} /> : undefined}
      />
    </Form.Item>
  )
}
