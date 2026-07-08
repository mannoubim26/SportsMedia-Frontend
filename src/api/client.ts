// Lightweight fetch wrapper around the backend REST API.
//
// - Attaches the JWT (from localStorage) to every request.
// - Sends JSON bodies by default; when a FormData body is passed it lets the
//   browser set the multipart Content-Type (with boundary) automatically.
// - Unwraps the standard `{ success, message, data }` envelope and throws an
//   `ApiError` when the request fails.

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export class ApiError extends Error {
  status: number
  constructor(message: string, status = 0) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

interface RequestOptions {
  method?: string
  body?: unknown
  headers?: Record<string, string>
  signal?: AbortSignal
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const token = localStorage.getItem('token')
  const isFormData = options.body instanceof FormData

  const headers: Record<string, string> = { ...(options.headers ?? {}) }
  if (!isFormData && options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  let res: Response
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      signal: options.signal,
      body: isFormData
        ? (options.body as FormData)
        : options.body !== undefined
          ? JSON.stringify(options.body)
          : undefined,
    })
  } catch {
    throw new ApiError('Network error. Please check your connection and try again.')
  }

  // Some endpoints (e.g. logout) may return an empty body.
  let payload: { success?: boolean; message?: string; data?: T } | null = null
  const raw = await res.text()
  if (raw) {
    try {
      payload = JSON.parse(raw)
    } catch {
      payload = null
    }
  }

  if (!res.ok || payload?.success === false) {
    throw new ApiError(payload?.message || `Request failed (${res.status})`, res.status)
  }

  // Prefer the unwrapped `data` field, but fall back to the whole payload.
  return (payload?.data ?? payload) as T
}

export const api = {
  get: <T>(path: string, signal?: AbortSignal) => request<T>(path, { signal }),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: 'POST', body }),
  put: <T>(path: string, body?: unknown) => request<T>(path, { method: 'PUT', body }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
}
