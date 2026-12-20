import { api } from './client'

export type ApplicationStatus = 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED'

export interface TimelineEvent {
  status: ApplicationStatus
  note: string
  timestamp: string
}

export interface Application {
  id: string
  userId: string
  serviceCode: string
  serviceName: string
  status: ApplicationStatus
  notes: string | null
  timeline: TimelineEvent[]
  createdAt: string
  updatedAt: string
}

export interface ApplicationPage {
  content: Application[]
  totalElements: number
  totalPages: number
  number: number
}

export const applicationsApi = {
  create: (serviceCode: string) =>
    api.post<Application>('/api/v1/applications', { serviceCode }),

  list: (page = 0) =>
    api.get<ApplicationPage>(`/api/v1/applications?page=${page}`),

  get: (id: string) =>
    api.get<Application>(`/api/v1/applications/${id}`),

  updateStatus: (id: string, status: ApplicationStatus, note?: string) =>
    api.put<Application>(`/api/v1/applications/${id}/status`, { status, note }),
}
