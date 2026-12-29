import { api } from '@repo/shared/api'
import { queryKeys } from '@repo/shared/data'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Attachment, BlockId } from './catalog'
import type { CollectionName } from './collections'
import { attachmentUrl } from './upload'

export interface StoredBlock {
  id: string
  content: Record<string, unknown>
  hidden: boolean
  version: number
  updated_at: string
}

export type Publication = 'started' | 'disabled' | 'failed' | 'unneeded'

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

export interface StoredItem {
  id: string
  content: Record<string, unknown>
  hidden: boolean
  version: number
  updated_at: string
}

interface ItemInput {
  /** Sin elemento, se crea uno nuevo. */
  item?: StoredItem
  content: Record<string, unknown>
  hidden: boolean
}

interface ItemChange {
  publication: Publication
  /** El archivo que se ha dejado de usar no se ha podido borrar. */
  file_left: boolean
}

export function useCollection(name: CollectionName) {
  return useQuery({
    queryKey: queryKeys.cmsCollection(name),
    queryFn: () => api.get<StoredItem[]>(`/collections/${name}`),
  })
}

export function useSaveItem(name: CollectionName) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ item, ...body }: ItemInput) =>
      item
        ? api.put<ItemChange & { item: StoredItem }>(`/collections/${name}/${item.id}`, {
            ...body,
            version: item.version,
          })
        : api.post<ItemChange & { item: StoredItem }>(`/collections/${name}`, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.cmsCollection(name) }),
  })
}

export function useRemoveItem(name: CollectionName) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, version }: StoredItem) =>
      api.delete<ItemChange>(`/collections/${name}/${id}?version=${version}`),
    // También si falla: puede que alguien lo haya cambiado o borrado antes.
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.cmsCollection(name) }),
  })
}

export function useAttachmentUrl(file: Attachment) {
  return useQuery({
    queryKey: queryKeys.cmsFile(file.path),
    queryFn: () => attachmentUrl(file),
    // Se renueva antes de que caduque la dirección firmada.
    staleTime: 50 * 60_000,
    refetchInterval: 50 * 60_000,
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
