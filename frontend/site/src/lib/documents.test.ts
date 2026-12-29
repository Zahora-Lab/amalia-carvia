import { describe, expect, it, vi } from 'vitest'

vi.mock('@repo/shared', async (original) => ({
  ...(await original<object>()),
  getEnv: () => ({ supabaseUrl: 'https://x.supabase.co' }),
}))

import {
  type DocumentItem,
  documentHref,
  documentReference,
  documentTag,
  generatedDocuments,
} from './documents'

const base: DocumentItem = {
  id: 'nuevo',
  type: 'general',
  title: 'Acta',
  description: '',
  reference: '',
  document_date: '',
  file: null,
  sections: [],
}
const file = { bucket: 'cms' as const, path: 'a.pdf', name: 'Acta de enero.pdf', size: 1_500_000 }

describe('documentos', () => {
  it('descarga el archivo con su nombre original', () => {
    expect(documentHref({ ...base, file })).toBe(
      'https://x.supabase.co/storage/v1/object/public/cms/a.pdf?download=Acta%20de%20enero.pdf',
    )
    expect(documentTag({ ...base, file })).toBe('PDF · 1,4 MB')
  })

  it('sin archivo, genera un texto con las secciones', () => {
    const item = { ...base, sections: [{ heading: 'Uno', body: 'Texto' }] }
    expect(documentHref(item)).toBe('/documentos/nuevo.txt')
    expect(documentTag(item)).toBe('TXT · 1 KB')
    expect(generatedDocuments([item, { ...item, file }])).toHaveLength(1)
  })

  it('indica el tipo, salvo en los generales, la referencia y la fecha', () => {
    expect(documentReference({ ...base, reference: 'Rev. 2024' })).toBe('Rev. 2024')
    expect(documentReference({ ...base, type: 'acta', document_date: '2027-01-15' })).toBe(
      'Acta • 15 ene 2027',
    )
  })

  it('sin archivo ni texto no hay descarga', () => {
    expect(documentHref(base)).toBeUndefined()
    expect(documentTag(base)).toBeUndefined()
  })
})
