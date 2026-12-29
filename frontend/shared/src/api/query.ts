import { QueryClient } from '@tanstack/react-query'

/** Errores 4xx (de la API o de Supabase): no se arreglan reintentando. */
function isClientError(error: unknown): boolean {
  const status =
    typeof error === 'object' && error !== null && 'status' in error ? Number(error.status) : 0
  return status >= 400 && status < 500
}

/** Un solo QueryClient para toda la página (compartido entre islas de Astro). */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => !isClientError(error) && failureCount < 2,
    },
  },
})

/** Claves de caché centralizadas: invalida siempre por estas claves, nunca con strings sueltos. */
export const queryKeys = {
  cmsBlocks: ['cms', 'blocks'],
  cmsAdmins: ['cms', 'admins'],
  cmsCollection: (name: string) => ['cms', 'collections', name],
  cmsFile: (path: string) => ['cms', 'files', path],
} as const
