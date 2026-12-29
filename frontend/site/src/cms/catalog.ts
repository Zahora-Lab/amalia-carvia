import blocks from '../../../../backend/app/modules/cms/blocks.json'

/**
 * Catálogo de bloques editables. La definición (qué bloques hay y qué campos tienen) está en
 * `backend/app/modules/cms/blocks.json`, que también usa la API para validar: aquí solo se le
 * ponen tipos.
 */

export interface MediaItem {
  type: 'image' | 'video'
  src: string
  alt: string
  title: string
  subtitle: string
}

export interface Attachment {
  /** `cms` es público; `cms-private`, solo para admins (documentos internos). */
  bucket: 'cms' | 'cms-private'
  path: string
  name: string
  /** Tamaño en bytes. */
  size: number
}

export interface DocumentSection {
  heading: string
  body: string
}

/** Campos que no son un texto simple. El resto (fechas y horas incluidas) son `string`. */
interface SpecialFields {
  media: MediaItem[]
  paragraphs: string[]
  sections: DocumentSection[]
  file: Attachment | null
  featured: boolean
}

export type Values<Fields> = {
  [K in keyof Fields]: K extends keyof SpecialFields ? SpecialFields[K] : string
}

type Blocks = typeof blocks
export type BlockId = keyof Blocks

type ItemFields<Id extends BlockId> = Blocks[Id] extends { items: { fields: infer Fields } }
  ? Fields
  : never

export type BlockItem<Id extends BlockId> = { id: string; hidden: boolean } & Values<ItemFields<Id>>

export type BlockContent<Id extends BlockId> = Values<Blocks[Id]['fields']> &
  (Blocks[Id] extends { items: object } ? { items: BlockItem<Id>[] } : unknown)

export type FieldType =
  | 'text'
  | 'textarea'
  | 'paragraphs'
  | 'media'
  | 'file'
  | 'sections'
  | 'toggle'
  | 'date'
  | 'time'
  | 'phone'
  | 'email'
  | 'url'
  | 'select'

export interface FieldSpec {
  type: FieldType
  required?: boolean
  max?: number
  /** Valores de un `select`. */
  options?: string[]
}

export interface BlockSpec {
  page: 'inicio' | 'nosotras' | 'contacto'
  type: 'text' | 'media' | 'form'
  fields: Record<string, FieldSpec>
  items?: {
    canAdd: boolean
    max: number
    ids?: string[]
    fields: Record<string, FieldSpec>
  }
}

/** El mismo catálogo sin tipos literales, para recorrerlo (panel y valores vacíos). */
export const CATALOG = blocks as unknown as Record<BlockId, BlockSpec>
export const BLOCK_IDS = Object.keys(blocks) as BlockId[]

const EMPTY: Partial<Record<FieldType, () => unknown>> = {
  paragraphs: () => [],
  media: () => [],
  sections: () => [],
  file: () => null,
  toggle: () => false,
  // Sin elegir: Ant Design solo muestra el hueco con `undefined`.
  select: () => undefined,
}

export function emptyValues(fields: Record<string, FieldSpec>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(fields).map(([name, { type }]) => {
      const empty = EMPTY[type]
      return [name, empty ? empty() : '']
    }),
  )
}

/** Rellena los campos que falten: lo guardado puede ser anterior a un campo nuevo. */
export function completeContent<Id extends BlockId>(id: Id, stored: object): BlockContent<Id> {
  const spec = CATALOG[id]
  const content: Record<string, unknown> = { ...emptyValues(spec.fields), ...stored }
  if (spec.items) {
    const { fields } = spec.items
    const items = Array.isArray(content.items) ? content.items : []
    content.items = items.map((item: object) => ({
      hidden: false,
      ...emptyValues(fields),
      ...item,
    }))
  }
  return content as BlockContent<Id>
}
