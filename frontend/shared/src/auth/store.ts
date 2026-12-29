import { isAuthApiError, type Session } from '@supabase/supabase-js'
import { create } from 'zustand'
import { queryClient } from '../api/query'
import { getSupabase } from '../supabase'
import { parseRole, type Role } from './roles'

export type AuthStatus = 'loading' | 'authenticated' | 'anonymous'

interface AuthState {
  status: AuthStatus
  session: Session | null
  role: Role
}

/**
 * Estado de la sesión. Es un store de módulo: todas las islas de Astro de una misma página
 * comparten la misma instancia. Solo se escribe desde aquí (applySession).
 */
export const useAuthStore = create<AuthState>()(() => ({
  status: 'loading',
  session: null,
  role: 'user',
}))

function applySession(session: Session | null): void {
  useAuthStore.setState({
    session,
    status: session ? 'authenticated' : 'anonymous',
    role: parseRole(session?.user.app_metadata.role),
  })
}

let initialized = false

/** Idempotente: puede llamarse desde cada isla sin duplicar suscripciones. */
export function initAuth(): void {
  if (initialized) return
  initialized = true
  const supabase = getSupabase()
  void supabase.auth.getSession().then(({ data }) => applySession(data.session))
  supabase.auth.onAuthStateChange((_event, session) => applySession(session))
}

/** Entra con correo y contraseña. Devuelve `false` si no coinciden (sin decir cuál falla). */
export async function signIn(email: string, password: string): Promise<boolean> {
  const { error } = await getSupabase().auth.signInWithPassword({ email, password })
  if (!error) return true
  // Una cuenta sin confirmar se trata igual: la pantalla no revela qué correos existen.
  if (
    isAuthApiError(error) &&
    ['invalid_credentials', 'email_not_confirmed'].includes(String(error.code))
  ) {
    return false
  }
  throw error
}

export type PasswordProblem = 'weak' | 'same' | 'reauthenticate' | 'failed'

const PASSWORD_PROBLEMS: Record<string, PasswordProblem> = {
  weak_password: 'weak',
  same_password: 'same',
  reauthentication_needed: 'reauthenticate',
}

/** Crea o cambia la contraseña de la sesión actual. Devuelve el problema, si lo hay. */
export async function changePassword(password: string): Promise<PasswordProblem | null> {
  const { error } = await getSupabase().auth.updateUser({ password })
  return error ? (PASSWORD_PROBLEMS[String(error.code)] ?? 'failed') : null
}

/**
 * Envía el enlace de acceso. Un correo sin cuenta no da error (ni recibe nada): así la pantalla
 * no revela qué correos están habilitados.
 */
export async function requestLoginLink(email: string, redirectTo: string): Promise<void> {
  const { error } = await getSupabase().auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo: redirectTo },
  })
  if (!error) return
  const unknownAccount =
    isAuthApiError(error) &&
    ['otp_disabled', 'signup_disabled', 'user_not_found'].includes(String(error.code))
  if (!unknownAccount) throw error
}

export async function signOut(): Promise<void> {
  await getSupabase().auth.signOut()
  queryClient.clear()
}
