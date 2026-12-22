import { api } from './client'

export interface ChatTurnDto {
  role: 'user' | 'assistant'
  content: string
  intent: string | null
  createdAt: string
}

export function loadChatHistory(limit = 40): Promise<ChatTurnDto[]> {
  return api.get<ChatTurnDto[]>(`/api/v1/ai/history?limit=${limit}`)
}
