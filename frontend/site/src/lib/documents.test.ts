import { describe, expect, it } from 'vitest'
import { type DocumentItem, documentHref, documentTag, generatedDocuments } from './documents'

const base: DocumentItem = {
  id: 'nuevo',
  hidden: false,
  title: 'Acta',
  description: '',
  footerMeta: '',
  file: null,
  sections: [],
}
const file = { url: 'https://x.supabase.co/cms/a.pdf', name: 'Acta de enero.pdf', size: 1_500_000 }

describe('documentos', () => {
  it('descarga el archivo con su nombre original', () => {
    expect(documentHref({ ...base, file })).toBe(`${file.url}?download=Acta%20de%20enero.pdf`)
    expect(documentTag({ ...base, file })).toBe('PDF · 1,4 MB')
  })

  it('sin archivo, genera un texto con las secciones', () => {
    const item = { ...base, sections: [{ heading: 'Uno', body: 'Texto' }] }
    expect(documentHref(item)).toBe('/documentos/nuevo.txt')
    expect(documentTag(item)).toBe('TXT · 1 KB')
    expect(generatedDocuments([item, { ...item, file }])).toHaveLength(1)
  })

  it('sin archivo ni texto no hay descarga', () => {
    expect(documentHref(base)).toBeUndefined()
    expect(documentTag(base)).toBeUndefined()
  })
})
