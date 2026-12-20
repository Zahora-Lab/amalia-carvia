import { useEffect, useState } from 'react'
import { MembershipModal } from '../components/membership/MembershipModal'
import { IslandRoot } from './IslandRoot'

/**
 * Isla del alta de socia (en todas las páginas, desde `BaseLayout`). Se abre con cualquier
 * elemento con `data-open-join` (botones «Unirse», «Súmate»…).
 */
export default function MembershipIsland() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null
      if (target?.closest('[data-open-join]')) {
        event.preventDefault()
        setOpen(true)
      }
    }
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [])

  return (
    <IslandRoot>
      <MembershipModal open={open} onClose={() => setOpen(false)} />
    </IslandRoot>
  )
}
