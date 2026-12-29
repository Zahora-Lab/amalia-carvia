import { getEnv } from '../env'
import { getSupabase } from '../supabase'

/** Error normalizado de la API: `{ "error": { code, message, request_id, details } }`. */
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly requestId: string | undefined
  readonly details: unknown

  constructor(init: {
    status: number
    code: string
    message: string
    requestId?: string | undefined
    details?: unknown
    cause?: unknown
  }) {
    super(init.message, { cause: init.cause })
    this.name = 'ApiError'
    this.status = init.status
    this.code = init.code
    this.requestId = init.requestId
    this.details = init.details
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
type QueryValue = string | number | boolean | undefined

export interface RequestOptions {
  query?: Record<string, QueryValue>
  body?: unknown
  signal?: AbortSignal
  /** Por defecto se envía el token de la sesión; `false` para endpoints públicos. */
  auth?: boolean
  /** Reintentos ante errores de red o 502/503/504. Solo se aplican a GET. */
  retries?: number
}

const RETRYABLE_STATUS = new Set([502, 503, 504])

export const retryConfig = { baseDelayMs: 300 }

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function authHeaders(): Promise<Record<string, string>> {
  const { data } = await getSupabase().auth.getSession()
  const token = data.session?.access_token
  return token ? { Authorization: `Bearer ${token}` } : {}
}

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const url = new URL(`${getEnv().apiUrl}${path.startsWith('/') ? path : `/${path}`}`)
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value))
  }
  return url.toString()
}

async function toApiError(response: Response): Promise<ApiError> {
  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    payload = undefined
  }
  const error: Record<string, unknown> =
    typeof payload === 'object' && payload !== null && 'error' in payload
      ? (payload as { error: Record<string, unknown> }).error
      : {}
  return new ApiError({
    status: response.status,
    code: typeof error.code === 'string' ? error.code : 'http_error',
    message: typeof error.message === 'string' ? error.message : response.statusText,
    requestId:
      typeof error.request_id === 'string'
        ? error.request_id
        : (response.headers.get('X-Request-ID') ?? undefined),
    details: error.details,
  })
}

export async function request<T>(
  method: Method,
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.auth === false ? {} : await authHeaders()),
  }
  let body: string | undefined
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(options.body)
  }

  const url = buildUrl(path, options.query)
  const maxRetries = method === 'GET' ? (options.retries ?? 2) : 0

  for (let attempt = 0; ; attempt++) {
    let response: Response
    try {
      response = await fetch(url, { method, headers, body, signal: options.signal })
    } catch (cause) {
      if (options.signal?.aborted || attempt >= maxRetries) {
        throw new ApiError({
          status: 0,
          code: 'network_error',
          message: 'No se pudo conectar con el servidor',
          cause,
        })
      }
      await sleep(retryConfig.baseDelayMs * 2 ** attempt)
      continue
    }

    if (RETRYABLE_STATUS.has(response.status) && attempt < maxRetries) {
      await sleep(retryConfig.baseDelayMs * 2 ** attempt)
      continue
    }
    if (!response.ok) throw await toApiError(response)
    if (response.status === 204) return undefined as T
    return (await response.json()) as T
  }
}

/** Cliente de la API con el token de la sesión y errores normalizados. */
export const api = {
  get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('POST', path, { ...options, body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('PUT', path, { ...options, body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('PATCH', path, { ...options, body }),
  delete: <T = void>(path: string, options?: RequestOptions) => request<T>('DELETE', path, options),
}
