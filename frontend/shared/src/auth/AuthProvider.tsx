import { type ReactNode, useEffect } from 'react'
import { initAuth } from './store'

/** Arranca la escucha de la sesión de Supabase (una sola vez aunque haya varias islas). */
export function AuthProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    initAuth()
  }, [])
  return children
}
