import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { getEnv } from './env'
import type { Database } from './types/database'

let client: SupabaseClient<Database> | undefined

/**
 * Cliente único de Supabase para todo el frontend. En Astro, todas las islas de una página
 * comparten esta instancia (y por tanto la sesión): no copies el token a ningún otro sitio.
 *
 * Úsalo para la sesión (login, logout, recuperar contraseña) y Storage. Los datos de negocio
 * se piden a la API (`api`), que aplica roles, validación y auditoría.
 */
export function getSupabase(): SupabaseClient<Database> {
  if (!client) {
    const { supabaseUrl, supabaseAnonKey } = getEnv()
    client = createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  }
  return client
}

export type { Database, Enums, Tables } from './types/database'
