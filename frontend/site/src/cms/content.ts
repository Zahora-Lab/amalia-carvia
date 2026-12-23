import { api } from '@repo/shared/api'
import { type BlockContent, type BlockId, completeContent } from './catalog'
import { defaultContent } from './defaults'

/** Lo que devuelve `GET /cms/published`: ya sin elementos ocultos. */
interface PublishedBlock {
  id: string
  hidden: boolean
  content: Record<string, unknown> | null
}

type Published = Map<string, PublishedBlock>

/**
 * Sin CMS, la web usa el contenido inicial. Con él, un fallo de la API detiene el build a
 * propósito: el hosting mantiene la versión anterior en lugar de publicar textos antiguos.
 */
async function fetchPublished(): Promise<Published> {
  if (import.meta.env.PUBLIC_CMS_ENABLED !== 'true') return new Map()
  const blocks = await api.get<PublishedBlock[]>('/cms/published', { auth: false })
  return new Map(blocks.map((block) => [block.id, block]))
}

let cached: Promise<Published> | undefined

function getPublished(): Promise<Published> {
  // En desarrollo se pide en cada página para ver los cambios sin reiniciar.
  if (import.meta.env.DEV) return fetchPublished()
  cached ??= fetchPublished()
  return cached
}

/** Contenido de un bloque para pintarlo en la web, o `null` si está oculto. */
export async function getBlock<Id extends BlockId>(id: Id): Promise<BlockContent<Id> | null> {
  const block = (await getPublished()).get(id)
  if (block?.hidden) return null
  return block?.content ? completeContent(id, block.content) : defaultContent(id)
}
