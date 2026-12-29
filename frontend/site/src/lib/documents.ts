import type { BlockItem } from '../cms/catalog'
import { DOCUMENTS } from '../data/nosotras'
import { t } from '../i18n'

export type DocumentItem = BlockItem<'nosotras.documents'>

const generatedName = (id: string) =>
  DOCUMENTS.find((item) => item.id === id)?.fileName ?? `${id}.txt`

/** Documentos sin archivo adjunto: se ofrecen como fichero de texto con sus secciones. */
export function generatedDocuments(items: readonly DocumentItem[]) {
  return items
    .filter((item) => !item.file && item.sections.length > 0)
    .map((item) => ({ item, fileName: generatedName(item.id) }))
}

/** URL de descarga, o `undefined` si el documento no tiene archivo ni texto. */
export function documentHref({ id, file, sections }: DocumentItem): string | undefined {
  if (file) {
    // `download` en un enlace a otro dominio no funciona; Storage lo hace con este parámetro.
    const separator = file.url.includes('?') ? '&' : '?'
    return `${file.url}${separator}download=${encodeURIComponent(file.name)}`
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

/** Texto plano del documento, con cabecera, descripción y secciones. */
export function documentText(item: DocumentItem): string {
  return [
    t('nosotras.documents.fileHeader'),
    '='.repeat(50),
    t('nosotras.documents.fileDocument', { title: item.title }),
    ...(item.footerMeta
      ? [t('nosotras.documents.fileReference', { reference: item.footerMeta })]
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
