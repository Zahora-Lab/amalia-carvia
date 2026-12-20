/// <reference path="./env.d.ts" />

export interface PublicEnv {
  environment: string
  supabaseUrl: string
  supabaseAnonKey: string
  apiUrl: string
}

let cached: PublicEnv | undefined

function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(
      `Falta la variable de entorno ${name}. Revisa el .env de la raíz (ver .env.example).`,
    )
  }
  return value
}

/** Lee y valida las variables públicas una sola vez (falla pronto si falta alguna). */
export function getEnv(): PublicEnv {
  cached ??= {
    environment: import.meta.env.PUBLIC_ENVIRONMENT ?? 'local',
    supabaseUrl: required('PUBLIC_SUPABASE_URL', import.meta.env.PUBLIC_SUPABASE_URL),
    supabaseAnonKey: required('PUBLIC_SUPABASE_ANON_KEY', import.meta.env.PUBLIC_SUPABASE_ANON_KEY),
    apiUrl: (import.meta.env.PUBLIC_API_URL ?? 'http://localhost:8000').replace(/\/+$/, ''),
  }
  return cached
}
