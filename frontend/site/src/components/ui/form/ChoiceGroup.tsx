import { Form, Radio } from 'antd'
import type { ReactNode } from 'react'
import styles from './ChoiceGroup.module.css'

interface Choice {
  value: string
  title: ReactNode
  description?: ReactNode
}

interface ChoiceGroupProps {
  name: string
  label?: ReactNode
  /** Nombre accesible del grupo cuando no hay etiqueta visible. */
  ariaLabel?: string
  options: Choice[]
  /** Tarjetas grandes con título y descripción, o botones compactos. */
  variant?: 'cards' | 'compact'
}

/** Elección única entre pocas opciones visibles: `Form.Item` + `Radio.Group` en rejilla. */
export function ChoiceGroup({
  name,
  label,
  ariaLabel,
  options,
  variant = 'cards',
}: ChoiceGroupProps) {
  return (
    <Form.Item name={name} label={label}>
      <Radio.Group
        aria-label={ariaLabel}
        className={`${styles.group} ${styles[variant]}`}
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((option) => (
          <Radio key={option.value} value={option.value} className={styles.choice}>
            <span className={styles.title}>{option.title}</span>
            {option.description && <span className={styles.description}>{option.description}</span>}
          </Radio>
        ))}
      </Radio.Group>
    </Form.Item>
  )
}
