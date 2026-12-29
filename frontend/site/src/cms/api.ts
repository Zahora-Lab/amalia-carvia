import { api } from '@repo/shared/api'
import { queryKeys } from '@repo/shared/data'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { BlockId } from './catalog'

export interface StoredBlock {
  id: string
  content: Record<string, unknown>
  hidden: boolean
  version: number
  updated_at: string
}

export type Publication = 'started' | 'disabled' | 'failed'

interface SaveInput {
  id: BlockId
  content: Record<string, unknown>
  hidden: boolean
  version: number
}

/**
 * Bloques guardados. Nunca se refresca solo: cambiaría el formulario mientras alguien escribe.
 * Se vuelve a pedir al cambiar de bloque o al cargar la última versión.
 */
export function useBlocks() {
  return useQuery({
    queryKey: queryKeys.cmsBlocks,
    queryFn: () => api.get<StoredBlock[]>('/cms/blocks'),
    staleTime: Number.POSITIVE_INFINITY,
    refetchOnReconnect: false,
  })
}

export function useSaveBlock() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...body }: SaveInput) =>
      api.put<{ block: StoredBlock; publication: Publication }>(`/cms/blocks/${id}`, body),
    onSuccess: ({ block }) => {
      queryClient.setQueryData<StoredBlock[]>(queryKeys.cmsBlocks, (blocks = []) => [
        ...blocks.filter((item) => item.id !== block.id),
        block,
      ])
    },
  })
}

export function usePublish() {
  return useMutation({
    mutationFn: () => api.post<{ publication: Publication }>('/cms/publish'),
  })
}

export interface Admin {
  id: string
  email: string
  role: 'admin' | 'superadmin'
  last_sign_in_at: string | null
}

export function useAdmins() {
  return useQuery({
    queryKey: queryKeys.cmsAdmins,
    queryFn: () => api.get<Admin[]>('/admins'),
  })
}

export function useAddAdmin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (email: string) => api.post<Admin>('/admins', { email }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.cmsAdmins }),
  })
}

export function useRemoveAdmin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/admins/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.cmsAdmins }),
  })
}
