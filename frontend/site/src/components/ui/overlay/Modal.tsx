import { Modal as AntModal } from 'antd'
import type { ReactNode } from 'react'
import styles from './Modal.module.css'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: ReactNode
  subtitle?: ReactNode
  /** Imagen o icono a la izquierda del título. */
  media?: ReactNode
  footer?: ReactNode
  width?: number
  children: ReactNode
}

/**
 * Ventana modal de las islas: `Modal` de Ant Design con cabecera de la marca (icono, título y
 * subtítulo), cuerpo con scroll propio y pie fijo.
 */
export function Modal({
  open,
  onClose,
  title,
  subtitle,
  media,
  footer,
  width = 672,
  children,
}: ModalProps) {
  return (
    <AntModal
      open={open}
      onCancel={onClose}
      width={width}
      centered
      destroyOnHidden
      footer={footer ?? null}
      className={styles.modal}
      title={
        <div className={styles.header}>
          {media}
          <div className={styles.headings}>
            <span className={styles.title}>{title}</span>
            {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
          </div>
        </div>
      }
    >
      {children}
    </AntModal>
  )
}
