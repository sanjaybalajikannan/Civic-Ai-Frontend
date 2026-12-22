import { api } from './client'

export interface EligibilityRule {
  field: string
  operator: string
  value: string
  description: string
}

export interface PublicService {
  id: string
  serviceCode: string
  serviceName: string
  category: string
  description: string
  eligibilityRules?: EligibilityRule[]
  requiredDocuments?: string[]
  authority: string
  applicationUrl: string
  applyUrl?: string
  active: boolean
  benefits?: string
  maxBenefitAmount?: number
  schemeType?: string
  state?: string
  applicationOpenDate?: string
  applicationCloseDate?: string
}

export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

export const servicesApi = {
  list: (params?: { category?: string; q?: string; page?: number; size?: number }) => {
    const qs = new URLSearchParams()
    if (params?.category) qs.set('category', params.category)
    if (params?.q) qs.set('q', params.q)
    if (params?.page != null) qs.set('page', String(params.page))
    if (params?.size != null) qs.set('size', String(params.size))
    return api.get<Page<PublicService>>(`/api/v1/services?${qs}`)
  },
  get: (serviceCode: string) =>
    api.get<PublicService>(`/api/v1/services/${serviceCode}`),
  closingSoon: () =>
    api.get<PublicService[]>('/api/v1/services/closing-soon'),
}
