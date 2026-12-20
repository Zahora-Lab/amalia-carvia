import { Checkbox, Form } from 'antd'
import type { ReactNode } from 'react'
import styles from './CheckboxField.module.css'

interface CheckboxFieldProps {
  name: string
  children: ReactNode
  /** Si se indica, la casilla es obligatoria y este es el error cuando no está marcada. */
  requiredMessage?: string
  boxed?: boolean
}

/** Casilla de aceptación (condiciones, RGPD, avisos): `Form.Item` + `Checkbox`. */
export function CheckboxField({
  name,
  children,
  requiredMessage,
  boxed = false,
}: CheckboxFieldProps) {
  return (
    <Form.Item
      name={name}
      valuePropName="checked"
      className={boxed ? styles.boxed : styles.item}
      rules={
        requiredMessage
          ? [
              {
                validator: (_, checked: boolean) =>
                  checked ? Promise.resolve() : Promise.reject(new Error(requiredMessage)),
              },
            ]
          : undefined
      }
    >
      <Checkbox className={styles.checkbox}>{children}</Checkbox>
    </Form.Item>
  )
}
