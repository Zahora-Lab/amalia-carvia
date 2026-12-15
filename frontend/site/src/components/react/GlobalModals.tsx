import { useEffect, useState } from 'react'
import { type LegalTopic, onOpenJoinModal, onOpenLegalModal } from '../../lib/actions'
import { LegalModal } from './LegalModal'
import { MembershipModal } from './MembershipModal'

/**
 * Modales comunes a todas las páginas (hazte socia y textos legales).
 * Se abren con `openJoinModal()` o desde el HTML estático con
 * `data-open-join` y `data-open-legal="<tema>"`.
 */
export function GlobalModals() {
  const [isJoinOpen, setIsJoinOpen] = useState(false)
  const [legalTopic, setLegalTopic] = useState<LegalTopic | null>(null)

  useEffect(() => {
    const offJoin = onOpenJoinModal(() => setIsJoinOpen(true))
    const offLegal = onOpenLegalModal(setLegalTopic)

    const handleClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null
      if (target?.closest('[data-open-join]')) {
        event.preventDefault()
        setIsJoinOpen(true)
        return
      }
      const legal = target?.closest<HTMLElement>('[data-open-legal]')
      if (legal) {
        event.preventDefault()
        setLegalTopic(legal.dataset.openLegal as LegalTopic)
      }
    }
    document.addEventListener('click', handleClick)

    return () => {
      offJoin()
      offLegal()
      document.removeEventListener('click', handleClick)
    }
  }, [])

  return (
    <>
      <MembershipModal isOpen={isJoinOpen} onClose={() => setIsJoinOpen(false)} />
      <LegalModal topic={legalTopic} onClose={() => setLegalTopic(null)} />
    </>
  )
}
