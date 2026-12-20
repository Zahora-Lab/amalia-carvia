// Variables de entorno públicas (prefijo PUBLIC_). Astro y Vite las exponen en import.meta.env.
interface ImportMetaEnv {
  readonly PUBLIC_ENVIRONMENT?: string
  readonly PUBLIC_SUPABASE_URL?: string
  readonly PUBLIC_SUPABASE_ANON_KEY?: string
  readonly PUBLIC_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
