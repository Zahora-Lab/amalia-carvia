import { Alert } from 'antd'
import type { ReactNode } from 'react'

interface NoticeProps {
  tone: 'info' | 'error'
  title?: ReactNode
  children: ReactNode
  icon?: ReactNode
}

/** Aviso dentro de un formulario o panel: `Alert` de Ant Design con los tonos de la web. */
export function Notice({ tone, title, children, icon }: NoticeProps) {
  return (
    <Alert
      type={tone}
      showIcon
      icon={icon}
      title={title ?? children}
      description={title ? children : undefined}
      role={tone === 'error' ? 'alert' : 'status'}
    />
  )
}
