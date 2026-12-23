import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const get = vi.hoisted(() => vi.fn())
vi.mock('@repo/shared/api', () => ({ api: { get } }))

import { getBlock } from './content'
import { defaultContent } from './defaults'

describe('getBlock', () => {
  beforeEach(() => vi.stubEnv('PUBLIC_CMS_ENABLED', 'true'))
  afterEach(() => {
    vi.unstubAllEnvs()
    get.mockReset()
  })

  it('usa lo publicado y, si no se ha guardado nunca, el contenido inicial', async () => {
    get.mockResolvedValue([
      { id: 'home.quote', hidden: false, content: { text: 'Nueva', source: '' } },
    ])
    expect(await getBlock('home.quote')).toEqual({ text: 'Nueva', source: '' })
    expect(await getBlock('home.hero')).toEqual(defaultContent('home.hero'))
  })

  it('no pinta un bloque oculto', async () => {
    get.mockResolvedValue([{ id: 'home.quote', hidden: true, content: null }])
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
