import { Form, Input } from 'antd'
import type { Rule } from 'antd/es/form'
import type { NamePath } from 'antd/es/form/interface'
import type { ReactNode } from 'react'
import { MaterialIcon } from '../icons/MaterialIcon'
import styles from './fields.module.css'

interface TextFieldProps {
  name: NamePath
  label: ReactNode
  /** Texto pequeño a la derecha de la etiqueta («Libre elección», «*Obligatorio»…). */
  hint?: ReactNode
  rules?: Rule[]
  placeholder?: string
  icon?: string
  type?: 'text' | 'email' | 'tel' | 'url' | 'date' | 'time'
  autoComplete?: string
  inputMode?: 'text' | 'email' | 'tel'
  maxLength?: number
  /** Transforma el valor al escribir (mayúsculas, formato del IBAN…). */
  normalize?: (value: string) => string
  /** Muestra el error al salir del campo en lugar de en cada tecla. */
  validateOnBlur?: boolean
  monospace?: boolean
  className?: string
}

/** Campo de texto de una línea: `Form.Item` + `Input` de Ant Design con etiqueta, icono y reglas. */
export function TextField({
  name,
  label,
  hint,
  rules,
  placeholder,
  icon,
  type = 'text',
  autoComplete,
  inputMode,
  maxLength,
  normalize,
  validateOnBlur = false,
  monospace = false,
  className,
}: TextFieldProps) {
  return (
    <Form.Item
      name={name}
      label={hint ? <FieldLabel label={label} hint={hint} /> : label}
      rules={rules}
      normalize={normalize}
      validateTrigger={validateOnBlur ? 'onBlur' : 'onChange'}
      className={className}
    >
      <Input
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        spellCheck={monospace ? false : undefined}
        prefix={icon ? <MaterialIcon name={icon} className={styles.prefix} /> : undefined}
        className={monospace ? styles.monospace : undefined}
      />
    </Form.Item>
  )
}

/** Etiqueta con un texto de ayuda alineado a la derecha. */
export function FieldLabel({ label, hint }: { label: ReactNode; hint: ReactNode }) {
  return (
    <span className={styles.label}>
      <span>{label}</span>
      <span className={styles.hint}>{hint}</span>
    </span>
  )
}
