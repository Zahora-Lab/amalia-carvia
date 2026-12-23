import { Button } from 'antd'
import { MaterialIcon } from '../icons/MaterialIcon'

interface IconActionProps {
  icon: string
  /** Nombre de la acción: es lo que lee un lector de pantalla. */
  label: string
  disabled?: boolean
  danger?: boolean
  onClick?: () => void
}

/** Botón pequeño solo con icono (mover, quitar…). */
export function IconAction({ icon, label, disabled, danger, onClick }: IconActionProps) {
  return (
    <Button
      type="text"
      size="small"
      icon={<MaterialIcon name={icon} size={20} />}
      aria-label={label}
      title={label}
      disabled={disabled}
      danger={danger}
      onClick={onClick}
    />
  )
}
