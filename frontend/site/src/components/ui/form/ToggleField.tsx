import { Form, Switch } from 'antd'
import type { NamePath } from 'antd/es/form/interface'
import { type ReactNode, useId } from 'react'
import styles from './fields.module.css'

interface ToggleFieldProps {
  name: NamePath
  label: ReactNode
  /** El interruptor muestra lo contrario del valor: «Visible» sobre un campo `hidden`. */
  inverted?: boolean
}

/** Interruptor con su texto al lado: `Form.Item` + `Switch`. */
export function ToggleField({ name, label, inverted = false }: ToggleFieldProps) {
  const labelId = useId()
  return (
    <div className={styles.toggle}>
      <Form.Item
        name={name}
        noStyle
        getValueProps={(value: boolean) => ({ checked: inverted ? !value : Boolean(value) })}
        getValueFromEvent={(checked: boolean) => (inverted ? !checked : checked)}
      >
        <Switch aria-labelledby={labelId} />
      </Form.Item>
      <span id={labelId}>{label}</span>
    </div>
  )
}
