import { api } from '@repo/shared/api'
import { type BlockContent, type BlockId, completeContent } from './catalog'
import { type CollectionItem, type CollectionName, completeItem } from './collections'
import { defaultContent, defaultItems } from './defaults'

/** Lo que devuelve `GET /cms/published`: ya sin elementos ocultos. */
interface PublishedBlock {
  id: string
  hidden: boolean
  content: Record<string, unknown> | null
}

interface Published {
  blocks: Map<string, PublishedBlock>
  /** `null` sin CMS. Ya sin elementos ocultos ni documentos internos. */
  collections: Record<CollectionName, { id: string; content: object }[]> | null
}

/**
 * Sin CMS, la web usa el contenido inicial. Con él, un fallo de la API detiene el build a
 * propósito: el hosting mantiene la versión anterior en lugar de publicar textos antiguos.
 */
async function fetchPublished(): Promise<Published> {
  if (import.meta.env.PUBLIC_CMS_ENABLED !== 'true') {
    return { blocks: new Map(), collections: null }
  }
  const [blocks, collections] = await Promise.all([
    api.get<PublishedBlock[]>('/cms/published', { auth: false }),
    api.get<NonNullable<Published['collections']>>('/collections/published', { auth: false }),
  ])
  return { blocks: new Map(blocks.map((block) => [block.id, block])), collections }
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
  const block = (await getPublished()).blocks.get(id)
  if (block?.hidden) return null
  return block?.content ? completeContent(id, block.content) : defaultContent(id)
}

/**
 * Noticias, eventos o documentos publicados. Con el CMS encendido, una tabla vacía es una lista
 * vacía: nunca se mezclan los ejemplos con contenido real.
 */
export async function getCollection<Name extends CollectionName>(
  name: Name,
): Promise<CollectionItem<Name>[]> {
  const { collections } = await getPublished()
  if (!collections) return defaultItems(name)
  return collections[name].map(({ id, content }) => completeItem(name, id, content))
}
