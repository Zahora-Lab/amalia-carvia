import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, api, retryConfig } from './client'

vi.mock('../supabase', () => ({
  getSupabase: () => ({
    auth: {
      getSession: async () => ({ data: { session: { access_token: 'token-de-prueba' } } }),
    },
  }),
}))

const fetchMock = vi.fn<typeof fetch>()

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function sentHeaders(call = 0): Record<string, string> {
  return (fetchMock.mock.calls[call]?.[1]?.headers ?? {}) as Record<string, string>
}

beforeEach(() => {
  retryConfig.baseDelayMs = 0
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  fetchMock.mockReset()
  vi.unstubAllGlobals()
})

describe('api', () => {
  it('construye la URL con la query y devuelve el JSON', async () => {
    fetchMock.mockResolvedValueOnce(json(200, [{ id: 1 }]))

    const data = await api.get<{ id: number }[]>('/items', { query: { limit: 5, q: undefined } })

    expect(data).toEqual([{ id: 1 }])
    expect(fetchMock.mock.calls[0]?.[0]).toBe('http://api.test/items?limit=5')
  })

  it('envía el token de la sesión', async () => {
    fetchMock.mockResolvedValueOnce(json(200, {}))
    await api.get('/items')
    expect(sentHeaders().Authorization).toBe('Bearer token-de-prueba')
  })

  it('no envía el token si auth es false', async () => {
    fetchMock.mockResolvedValueOnce(json(200, {}))
    await api.get('/health', { auth: false })
    expect(sentHeaders()).not.toHaveProperty('Authorization')
  })

  it('normaliza los errores de la API', async () => {
    fetchMock.mockResolvedValueOnce(
      json(404, { error: { code: 'not_found', message: 'No encontrado', request_id: 'req-1' } }),
    )

    const error = await api.get('/items/9').catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 404, code: 'not_found', requestId: 'req-1' })
  })

  it('reintenta los GET ante 503 y errores de red', async () => {
    fetchMock
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(json(503, {}))
      .mockResolvedValueOnce(json(200, { ok: true }))

    await expect(api.get('/items')).resolves.toEqual({ ok: true })
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it('no reintenta los POST (podría duplicar efectos)', async () => {
    fetchMock.mockResolvedValueOnce(json(503, {}))
    await expect(api.post('/items', { title: 'x' })).rejects.toMatchObject({ status: 503 })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(sentHeaders()['Content-Type']).toBe('application/json')
  })

  it('devuelve undefined en 204', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }))
    await expect(api.delete('/items/1')).resolves.toBeUndefined()
  })
})
