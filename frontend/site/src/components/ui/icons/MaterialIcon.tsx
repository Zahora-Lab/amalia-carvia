import styles from './MaterialIcon.module.css'

interface MaterialIconProps {
  /** Nombre del icono de Material Symbols (la fuente está recortada: ver `scripts/subset-icons.py`). */
  name: string
  size?: number
  className?: string
}

/** Versión React de `ui/Icon.astro` para las islas. */
export function MaterialIcon({ name, size = 20, className }: MaterialIconProps) {
  return (
    <span
      className={className ? `${styles.icon} ${className}` : styles.icon}
      style={{ fontSize: size }}
      aria-hidden="true"
    >
      {name}
    </span>
  )
}
