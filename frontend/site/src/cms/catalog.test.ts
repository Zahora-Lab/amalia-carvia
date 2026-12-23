import { describe, expect, it } from 'vitest'
import { BLOCK_IDS, CATALOG, completeContent, type FieldType } from './catalog'
import { defaultContent } from './defaults'

/** Tipos que en TypeScript no son `string` y el único nombre de campo que los usa. */
const SPECIAL: Partial<Record<FieldType, string>> = {
  media: 'media',
  paragraphs: 'paragraphs',
  sections: 'sections',
  file: 'file',
  toggle: 'featured',
}

describe('catálogo del CMS', () => {
  it('los tipos de blocks.json coinciden con los de TypeScript', () => {
    for (const id of BLOCK_IDS) {
      const { fields, items } = CATALOG[id]
      for (const [name, { type }] of Object.entries({ ...fields, ...items?.fields })) {
        const special = Object.values(SPECIAL).includes(name)
        expect(special ? SPECIAL[type] : name, `${id}.${name}`).toBe(name)
        expect(type in SPECIAL, `${id}.${name}`).toBe(special)
      }
    }
  })

  it('el contenido inicial tiene exactamente los campos del catálogo', () => {
    for (const id of BLOCK_IDS) {
      const { fields, items } = CATALOG[id]
      const content = defaultContent(id) as Record<string, unknown> & { items?: object[] }
      const expected = [...Object.keys(fields), ...(items ? ['items'] : [])]
      expect(Object.keys(content).sort(), id).toEqual(expected.sort())
      for (const item of content.items ?? []) {
        const names = ['id', 'hidden', ...Object.keys(items?.fields ?? {})]
        expect(Object.keys(item).sort(), id).toEqual(names.sort())
      }
    }
  })

  it('un adjunto vacío es null, no una cadena', () => {
    expect(
      completeContent('nosotras.documents', { items: [{ id: 'a' }] }).items[0]?.file,
    ).toBeNull()
  })

  it('completa los campos que no existían al guardar', () => {
    const content = completeContent('home.news', { title: 'Noticias', items: [{ id: 'a' }] })
    expect(content.tagline).toBe('')
    expect(content.items[0]).toMatchObject({ id: 'a', hidden: false, media: [], paragraphs: [] })
  })
})
