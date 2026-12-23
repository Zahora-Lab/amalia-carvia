import { AuthProvider } from '@repo/shared/auth'
import { AdminApp } from '../components/admin/AdminApp'
import { IslandRoot } from './IslandRoot'

/**
 * Panel de gestión de contenidos (`/admin/`). Es la única isla que ocupa una página entera (ADR
 * 0011) y la única con sesión: por eso `AuthProvider` va aquí y no en `IslandRoot`.
 */
export default function AdminIsland() {
  return (
    <IslandRoot>
      <AuthProvider>
        <AdminApp />
      </AuthProvider>
    </IslandRoot>
  )
}
