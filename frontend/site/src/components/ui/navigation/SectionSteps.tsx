import { Steps } from 'antd'
import styles from './SectionSteps.module.css'

interface SectionStepsProps {
  ariaLabel: string
  steps: { key: string; title: string; done: boolean }[]
  onSelect: (key: string) => void
}

/**
 * Índice de un formulario largo: `Steps` de Ant Design donde cada paso salta a su sección y se
 * marca como hecho cuando sus campos son válidos.
 */
export function SectionSteps({ ariaLabel, steps, onSelect }: SectionStepsProps) {
  return (
    <nav aria-label={ariaLabel} className={styles.nav}>
      <Steps
        size="small"
        responsive={false}
        titlePlacement="vertical"
        current={-1}
        onChange={(index) => {
          const step = steps[index]
          if (step) onSelect(step.key)
        }}
        items={steps.map((step) => ({
          title: step.title,
          status: step.done ? 'finish' : 'wait',
        }))}
      />
    </nav>
  )
}
