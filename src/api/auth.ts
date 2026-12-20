import { api } from './client'

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  tokenType: string
  user: { id: string; email: string; roles: string[] }
}

export const authApi = {
  register: (email: string, password: string) =>
    api.post<AuthResponse>('/api/v1/auth/register', { email, password }),

  login: (email: string, password: string) =>
    api.post<AuthResponse>('/api/v1/auth/login', { email, password }),

  refresh: (refreshToken: string) =>
    api.post<AuthResponse>('/api/v1/auth/refresh', { refreshToken }),

  logout: () => api.post<void>('/api/v1/auth/logout', {}),

  me: () => api.get<{ id: string; email: string; roles: string[] }>('/api/v1/auth/me'),
}
