const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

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
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('accessToken')
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 30000)

  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, { ...options, headers, signal: controller.signal })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('TIMEOUT', 'Request timed out. Please try again.', 408)
    }
    throw err
  } finally {
    clearTimeout(timeoutId)
  }

  const envelope: ApiResponse<T> = await response.json()

  if (!envelope.success) {
    throw new ApiError(
      envelope.errorCode ?? 'UNKNOWN_ERROR',
      envelope.message,
      response.status,
    )
  }

  return envelope.data as T
}

async function requestForm<T>(path: string, body: FormData): Promise<T> {
  const token = localStorage.getItem('accessToken')
  const headers: Record<string, string> = {}
  if (token) headers['Authorization'] = `Bearer ${token}`
  // Do NOT set Content-Type — browser sets it with boundary for multipart
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 30000)
  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, { method: 'POST', headers, body, signal: controller.signal })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError('TIMEOUT', 'Request timed out. Please try again.', 408)
    }
    throw err
  } finally {
    clearTimeout(timeoutId)
  }
  const envelope: ApiResponse<T> = await response.json()
  if (!envelope.success) {
    throw new ApiError(envelope.errorCode ?? 'UNKNOWN_ERROR', envelope.message, response.status)
  }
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
