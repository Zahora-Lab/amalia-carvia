import { i18n } from '@repo/shared'
import { expect, it } from 'vitest'
import { BLOCK_IDS, CATALOG } from './catalog'
import { COLLECTION_NAMES, collectionFields } from './collections'

it('todos los bloques y campos del catálogo tienen su texto en el panel', () => {
  const missing = BLOCK_IDS.flatMap((id) => [
    `cms.blocks.${id}.title`,
    `cms.blocks.${id}.help`,
    ...Object.keys({ ...CATALOG[id].fields, ...CATALOG[id].items?.fields }).map(
      (name) => `cms.fields.${name}`,
    ),
  ]).filter((key) => !i18n.exists(key))
  expect(missing).toEqual([])
})

it('todas las colecciones tienen sus textos en el panel', () => {
  const missing = COLLECTION_NAMES.flatMap((name) => [
    `cms.tabs.${name}`,
    ...['title', 'help', 'add'].map((key) => `cms.collections.${name}.${key}`),
    ...Object.entries(collectionFields(name)).flatMap(([field, { options = [] }]) => [
      `cms.fields.${field}`,
      ...options.map((value) => `cms.options.${value}`),
    ]),
  ]).filter((key) => !i18n.exists(key))
  expect(missing).toEqual([])
})
