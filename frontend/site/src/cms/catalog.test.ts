import { describe, expect, it } from 'vitest'
import { BLOCK_IDS, CATALOG, completeContent, type FieldSpec, type FieldType } from './catalog'
import { COLLECTION_NAMES, collectionFields, completeItem } from './collections'
import { defaultContent, defaultItems } from './defaults'

/** Tipos que en TypeScript no son `string` y el único nombre de campo que los usa. */
const SPECIAL: Partial<Record<FieldType, string>> = {
  media: 'media',
  paragraphs: 'paragraphs',
  sections: 'sections',
  file: 'file',
  toggle: 'featured',
}

describe('catálogo del CMS', () => {
  it('los tipos de los JSON coinciden con los de TypeScript', () => {
    const all = [
      ...BLOCK_IDS.map((id) => [id, { ...CATALOG[id].fields, ...CATALOG[id].items?.fields }]),
      ...COLLECTION_NAMES.map((name) => [name, collectionFields(name)]),
    ] as [string, Record<string, FieldSpec>][]
    for (const [id, fields] of all) {
      for (const [name, { type }] of Object.entries(fields)) {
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

  it('completa los campos que no existían al guardar', () => {
    const content = completeContent('nosotras.commissions', { items: [{ id: 'a' }] })
    expect(content.title).toBe('')
    expect(content.items[0]).toMatchObject({ id: 'a', hidden: false, schedule: '' })
  })
})

describe('colecciones', () => {
  it('los ejemplos tienen exactamente los campos de su colección y tipos válidos', () => {
    for (const name of COLLECTION_NAMES) {
      const fields = collectionFields(name)
      for (const item of defaultItems(name) as { type?: string }[]) {
        expect(Object.keys(item).sort(), name).toEqual(['id', ...Object.keys(fields)].sort())
        if (fields.type) expect(fields.type.options).toContain(item.type)
      }
    }
  })

  it('un adjunto vacío es null, no una cadena', () => {
    expect(completeItem('documents', 'a', {}).file).toBeNull()
  })
})
