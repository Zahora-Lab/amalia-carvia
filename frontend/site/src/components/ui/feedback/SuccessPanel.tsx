import { Result } from 'antd'
import type { ReactNode } from 'react'
import { MaterialIcon } from '../icons/MaterialIcon'
import styles from './SuccessPanel.module.css'

interface SuccessPanelProps {
  title: ReactNode
  children: ReactNode
  icon?: string
  action?: ReactNode
}

/** Confirmación tras enviar un formulario: `Result` de Ant Design con el icono de la marca. */
export function SuccessPanel({ title, children, icon = 'verified', action }: SuccessPanelProps) {
  return (
    <Result
      role="status"
      className={styles.result}
      icon={
        <span className={styles.badge}>
          <MaterialIcon name={icon} size={36} />
        </span>
      }
      title={title}
      subTitle={children}
      extra={action}
    />
  )
}
