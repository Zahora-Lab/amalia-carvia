import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const get = vi.hoisted(() => vi.fn())
vi.mock('@repo/shared/api', () => ({ api: { get } }))

import { getBlock, getCollection } from './content'
import { defaultContent, defaultItems } from './defaults'

const EMPTY = { news: [], agenda: [], documents: [] }

const respond = (blocks: object[], collections: object = EMPTY) =>
  get.mockImplementation(async (path: string) => (path === '/cms/published' ? blocks : collections))

describe('getBlock', () => {
  beforeEach(() => vi.stubEnv('PUBLIC_CMS_ENABLED', 'true'))
  afterEach(() => {
    vi.unstubAllEnvs()
    get.mockReset()
  })

  it('usa lo publicado y, si no se ha guardado nunca, el contenido inicial', async () => {
    respond([{ id: 'home.quote', hidden: false, content: { text: 'Nueva', source: '' } }])
    expect(await getBlock('home.quote')).toEqual({ text: 'Nueva', source: '' })
    expect(await getBlock('home.hero')).toEqual(defaultContent('home.hero'))
  })

  it('no pinta un bloque oculto', async () => {
    respond([{ id: 'home.quote', hidden: true, content: null }])
    expect(await getBlock('home.quote')).toBeNull()
  })

  it('si la API falla, el build se detiene', async () => {
    get.mockRejectedValue(new Error('sin conexión'))
    await expect(getBlock('home.quote')).rejects.toThrow('sin conexión')
  })

  it('sin CMS no llama a la API', async () => {
    vi.stubEnv('PUBLIC_CMS_ENABLED', 'false')
    expect(await getBlock('home.quote')).toEqual(defaultContent('home.quote'))
    expect(get).not.toHaveBeenCalled()
  })
})

describe('getCollection', () => {
  afterEach(() => vi.unstubAllEnvs())

  it('con el CMS, solo lo publicado: una tabla vacía no enseña los ejemplos', async () => {
    vi.stubEnv('PUBLIC_CMS_ENABLED', 'true')
    respond([], { ...EMPTY, agenda: [{ id: 'a', content: { type: 'curso', title: 'Curso' } }] })
    expect(await getCollection('news')).toEqual([])
    expect(await getCollection('agenda')).toMatchObject([{ id: 'a', type: 'curso', note: '' }])
  })

  it('sin CMS, los ejemplos', async () => {
    vi.stubEnv('PUBLIC_CMS_ENABLED', 'false')
    expect(await getCollection('news')).toEqual(defaultItems('news'))
  })
})
