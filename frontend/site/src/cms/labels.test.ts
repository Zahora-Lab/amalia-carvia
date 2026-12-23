import { i18n } from '@repo/shared'
import { expect, it } from 'vitest'
import { BLOCK_IDS, CATALOG } from './catalog'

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
