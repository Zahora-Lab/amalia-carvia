import { DOCUMENTS, type DocumentId } from '../data/nosotras'
import { t } from '../i18n'

/** URL del documento descargable (lo genera `pages/documentos/[file].ts` al construir la web). */
export function documentHref(id: DocumentId): string {
  const doc = DOCUMENTS.find((item) => item.id === id)
  return `/documentos/${doc?.fileName ?? `${id}.txt`}`
}

/** Texto plano del documento, con cabecera, descripción y secciones. */
export function documentText(id: DocumentId): string {
  const key = `nosotras.documents.items.${id}` as const
  const sections = t(`${key}.sections`, { returnObjects: true })
  return [
    t('nosotras.documents.fileHeader'),
    '='.repeat(50),
    t('nosotras.documents.fileDocument', { title: t(`${key}.title`) }),
    t('nosotras.documents.fileReference', { reference: t(`${key}.footerMeta`) }),
    '',
    t(`${key}.description`),
    '',
    ...sections.flatMap((section, index) => [
      t('nosotras.documents.fileSection', { n: index + 1, heading: section.heading }),
      section.body,
      '',
    ]),
  ].join('\n')
}
