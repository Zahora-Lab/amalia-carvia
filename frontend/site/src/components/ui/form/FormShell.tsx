import { Form, type FormInstance } from 'antd'
import type { ReactNode } from 'react'
import styles from './FormShell.module.css'

interface FormShellProps<Values> {
  form: FormInstance<Values>
  name: string
  initialValues?: Partial<Values>
  onFinish: (values: Values) => void
  /** Recibe la ruta de cada campo con error. */
  onFinishFailed?: (fields: (string | number)[][]) => void
  onValuesChange?: () => void
  children: ReactNode
  className?: string
}

/**
 * Formulario de Ant Design con la configuración común de la web: etiquetas arriba, sin asterisco
 * automático (lo ponen las etiquetas) y desplazamiento al primer error al enviar.
 */
export function FormShell<Values>({
  form,
  name,
  initialValues,
  onFinish,
  onFinishFailed,
  onValuesChange,
  children,
  className,
}: FormShellProps<Values>) {
  return (
    <Form<Values>
      form={form}
      name={name}
      layout="vertical"
      requiredMark={false}
      initialValues={initialValues}
      onFinish={onFinish}
      onFinishFailed={({ errorFields }) =>
        onFinishFailed?.(errorFields.map((field) => field.name as (string | number)[]))
      }
      onValuesChange={onValuesChange}
      scrollToFirstError={{ behavior: 'smooth', block: 'center' }}
      className={className ? `${styles.form} ${className}` : styles.form}
    >
      {children}
    </Form>
  )
}
