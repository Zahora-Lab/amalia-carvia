import { useAuthStore } from './store'

export function useAuth() {
  const status = useAuthStore((state) => state.status)
  const session = useAuthStore((state) => state.session)
  const role = useAuthStore((state) => state.role)
  return { status, user: session?.user ?? null, role }
}
