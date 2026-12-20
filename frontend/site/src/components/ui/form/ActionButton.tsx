import { Button } from 'antd'
import type { ReactNode } from 'react'
import { MaterialIcon } from '../icons/MaterialIcon'

interface ActionButtonProps {
  children: ReactNode
  variant?: 'primary' | 'text' | 'link'
  htmlType?: 'button' | 'submit'
  icon?: string
  loading?: boolean
  onClick?: () => void
}

/** Botón de las islas: `Button` de Ant Design con las variantes de la web e icono al final. */
export function ActionButton({
  children,
  variant = 'primary',
  htmlType = 'button',
  icon,
  loading,
  onClick,
}: ActionButtonProps) {
  return (
    <Button
      type={variant}
      htmlType={htmlType}
      loading={loading}
      onClick={onClick}
      icon={icon ? <MaterialIcon name={icon} size={18} /> : undefined}
      iconPlacement="end"
      size="large"
      style={variant === 'primary' ? { fontWeight: 700 } : undefined}
    >
      {children}
    </Button>
  )
}
