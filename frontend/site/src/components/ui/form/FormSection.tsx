import type { ReactNode } from 'react'
import styles from './FormSection.module.css'

interface FormSectionProps {
  id: string
  title: ReactNode
  icon: ReactNode
  description?: ReactNode
  children: ReactNode
}

/** Bloque de un formulario largo con título e icono (el ancla `id` sirve para saltar a él). */
export function FormSection({ id, title, icon, description, children }: FormSectionProps) {
  const titleId = `${id}-title`
  return (
    <section id={id} aria-labelledby={titleId} className={styles.section}>
      <h3 id={titleId} className={styles.title}>
        {icon}
        {title}
      </h3>
      {description && <p className={styles.description}>{description}</p>}
      {children}
    </section>
  )
}
