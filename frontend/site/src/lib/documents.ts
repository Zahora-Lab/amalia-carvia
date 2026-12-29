import { getEnv } from '@repo/shared'
import type { Attachment } from '../cms/catalog'
import type { CollectionItem } from '../cms/collections'
import { optionLabel } from '../cms/labels'
import { DOCUMENTS } from '../data/nosotras'
import { t } from '../i18n'
import { shortDate } from './news'

export type DocumentItem = CollectionItem<'documents'>

const generatedName = (id: string) =>
  DOCUMENTS.find((item) => item.id === id)?.fileName ?? `${id}.txt`

/** Documentos sin archivo adjunto: se ofrecen como fichero de texto con sus secciones. */
export function generatedDocuments(items: readonly DocumentItem[]) {
  return items
    .filter((item) => !item.file && item.sections.length > 0)
    .map((item) => ({ item, fileName: generatedName(item.id) }))
}

const publicUrl = ({ bucket, path }: Attachment) =>
  `${getEnv().supabaseUrl}/storage/v1/object/public/${bucket}/${path}`

/** URL de descarga, o `undefined` si el documento no tiene archivo ni texto. */
export function documentHref({ id, file, sections }: DocumentItem): string | undefined {
  if (file) {
    // `download` en un enlace a otro dominio no funciona; Storage lo hace con este parámetro.
    return `${publicUrl(file)}?download=${encodeURIComponent(file.name)}`
  }
  return sections.length > 0 ? `/documentos/${generatedName(id)}` : undefined
}

function sizeLabel(bytes: number): string {
  const kilobytes = bytes / 1024
  const [value, unit] = kilobytes < 1024 ? [kilobytes, 'KB'] : [kilobytes / 1024, 'MB']
  const digits = unit === 'MB' ? 1 : 0
  return `${new Intl.NumberFormat('es', { maximumFractionDigits: digits }).format(Math.max(value, 1))} ${unit}`
}

/** «PDF · 1,4 MB», con el tipo y el tamaño reales. */
export function documentTag(item: DocumentItem): string | undefined {
  if (item.file) {
    const type = item.file.name.split('.').at(-1)?.toUpperCase() ?? ''
    return t('nosotras.documents.fileTag', { type, size: sizeLabel(item.file.size) })
  }
  if (item.sections.length === 0) return undefined
  const size = sizeLabel(new TextEncoder().encode(documentText(item)).length)
  return t('nosotras.documents.fileTag', { type: 'TXT', size })
}

/** «Acta • Sesión de enero • 15 ene 2027»; de los documentos generales no se dice el tipo. */
export function documentReference({ type, reference, document_date: date }: DocumentItem): string {
  return [type === 'general' ? '' : optionLabel(type), reference, date && shortDate(date)]
    .filter(Boolean)
    .join(' • ')
}

/** Texto plano del documento, con cabecera, descripción y secciones. */
export function documentText(item: DocumentItem): string {
  return [
    t('nosotras.documents.fileHeader'),
    '='.repeat(50),
    t('nosotras.documents.fileDocument', { title: item.title }),
    ...(item.reference
      ? [t('nosotras.documents.fileReference', { reference: item.reference })]
      : []),
    '',
    item.description,
    '',
    ...item.sections.flatMap((section, index) => [
      t('nosotras.documents.fileSection', { n: index + 1, heading: section.heading }),
      section.body,
      '',
    ]),
  ].join('\n')
}
