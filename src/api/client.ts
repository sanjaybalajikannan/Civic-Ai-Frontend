export const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

export interface ApiResponse<T = unknown> {
  success: boolean
  message: string
  data?: T
  errorCode?: string
  timestamp: string
}

export class ApiError extends Error {
  constructor(
    public readonly errorCode: string,
    message: string,
    public readonly status: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }

  get isUnauthorized() { return this.status === 401 }
}

// ---------------------------------------------------------------------------
// Token refresh — inspired by TRACS client.ts unauthorizedHandler pattern
// ---------------------------------------------------------------------------

let _refreshPromise: Promise<string | null> | null = null

function getTokenExp(token: string): number | null {
  try {
    const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(b64))
    return typeof payload.exp === 'number' ? payload.exp : null
  } catch {
    return null
  }
}

function isTokenExpiringSoon(token: string, thresholdSec = 60): boolean {
  const exp = getTokenExp(token)
  if (!exp) return true
  return Date.now() / 1000 >= exp - thresholdSec
}

export function clearAuth() {
  localStorage.removeItem('accessToken')
  localStorage.removeItem('refreshToken')
  localStorage.removeItem('sessionId')
}

function redirectToLogin() {
  clearAuth()
  window.location.href = '/login'
}

export async function doRefresh(): Promise<string | null> {
  const refreshToken = localStorage.getItem('refreshToken')
  if (!refreshToken) { redirectToLogin(); return null }
  try {
    const res = await fetch(`${BASE_URL}/api/v1/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
    if (!res.ok) { redirectToLogin(); return null }
    const env: ApiResponse<{ accessToken: string; refreshToken: string; sessionId: string }> =
      await res.json()
    if (!env.success || !env.data) { redirectToLogin(); return null }
    const { accessToken, refreshToken: newRT, sessionId } = env.data
    localStorage.setItem('accessToken', accessToken)
    if (newRT) localStorage.setItem('refreshToken', newRT)
    if (sessionId) localStorage.setItem('sessionId', sessionId)
    return accessToken
  } catch {
    redirectToLogin()
    return null
  }
}

/**
 * Returns a valid access token, silently refreshing when it expires within 60 s.
 * Returns null if no session exists.
 * Deduplicates concurrent refresh calls — only one network request fires at a time.
 */
export async function ensureValidToken(): Promise<string | null> {
  const token = localStorage.getItem('accessToken')
  if (!token) return null
  if (!isTokenExpiringSoon(token)) return token
  _refreshPromise ??= doRefresh().finally(() => { _refreshPromise = null })
  return _refreshPromise
}

// ---------------------------------------------------------------------------
// Core fetch helpers
// ---------------------------------------------------------------------------

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await ensureValidToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 30000)

  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, { ...options, headers, signal: controller.signal })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError')
      throw new ApiError('TIMEOUT', 'Request timed out. Please try again.', 408)
    throw err
  } finally {
    clearTimeout(timeoutId)
  }

  // On 401: attempt one token refresh then retry the original request
  if (response.status === 401) {
    const newToken = await doRefresh()
    if (!newToken)
      throw new ApiError('UNAUTHORIZED', 'Session expired. Please log in again.', 401)
    headers['Authorization'] = `Bearer ${newToken}`
    response = await fetch(`${BASE_URL}${path}`, { ...options, headers })
  }

  const envelope: ApiResponse<T> = await response.json()
  if (!envelope.success) {
    throw new ApiError(envelope.errorCode ?? 'UNKNOWN_ERROR', envelope.message, response.status)
  }
  return envelope.data as T
}

async function requestForm<T>(path: string, body: FormData): Promise<T> {
  const token = await ensureValidToken()
  const headers: Record<string, string> = {}
  if (token) headers['Authorization'] = `Bearer ${token}`

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 30000)
  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method: 'POST', headers, body, signal: controller.signal,
    })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError')
      throw new ApiError('TIMEOUT', 'Request timed out. Please try again.', 408)
    throw err
  } finally {
    clearTimeout(timeoutId)
  }

  if (response.status === 401) {
    const newToken = await doRefresh()
    if (!newToken)
      throw new ApiError('UNAUTHORIZED', 'Session expired. Please log in again.', 401)
    headers['Authorization'] = `Bearer ${newToken}`
    response = await fetch(`${BASE_URL}${path}`, { method: 'POST', headers, body })
  }

  const envelope: ApiResponse<T> = await response.json()
  if (!envelope.success)
    throw new ApiError(envelope.errorCode ?? 'UNKNOWN_ERROR', envelope.message, response.status)
  return envelope.data as T
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
  postForm: <T>(path: string, body: FormData) => requestForm<T>(path, body),
}
