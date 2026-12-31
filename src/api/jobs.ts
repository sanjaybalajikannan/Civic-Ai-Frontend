import { api } from './client'

export interface GovernmentJob {
  id: string
  jobCode: string
  jobTitle: string
  organization: string
  department: string
  category: string
  state?: string
  vacancies?: number
  qualifications: string[]
  minAge?: number
  maxAge?: number
  applicationOpenDate?: string
  applicationCloseDate?: string
  examDate?: string
  salary?: string
  officialUrl: string
  applyUrl?: string
  jobType: string
  itemType?: string
  fetchedAt?: string
}

export interface JobPage {
  content: GovernmentJob[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

export const jobsApi = {
  list: (params?: { category?: string; q?: string; itemType?: string; page?: number; size?: number }) => {
    const qs = new URLSearchParams()
    if (params?.category) qs.set('category', params.category)
    if (params?.q) qs.set('q', params.q)
    if (params?.itemType) qs.set('itemType', params.itemType)
    if (params?.page != null) qs.set('page', String(params.page))
    if (params?.size != null) qs.set('size', String(params.size))
    return api.get<JobPage>(`/api/v1/jobs?${qs}`)
  },
  get: (jobCode: string) => api.get<GovernmentJob>(`/api/v1/jobs/${jobCode}`),
  closingSoon: () => api.get<GovernmentJob[]>('/api/v1/jobs/closing-soon'),
}
