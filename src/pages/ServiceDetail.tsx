import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { servicesApi, type PublicService } from '../api/services'
import Navbar from '../components/Navbar'
import SchemeStatusBadge, { computeStatus } from '../components/SchemeStatusBadge'

const CAT_ICONS: Record<string, string> = {
  EDUCATION: '🎓', HEALTH: '🏥', AGRICULTURE: '🌾', EMPLOYMENT: '💼',
  HOUSING: '🏠', WOMEN_WELFARE: '👩', DISABILITY: '♿',
}

function isClosed(closeDate?: string) {
  return !!closeDate && new Date(closeDate).getTime() < Date.now()
}

export default function ServiceDetail() {
  const { serviceCode } = useParams<{ serviceCode: string }>()
  const [service, setService] = useState<PublicService | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!serviceCode) return
    servicesApi.get(serviceCode).then(setService).catch(e => setError(e.message))
  }, [serviceCode])

  if (error) return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220]">
      <Navbar />
      <div className="p-8 text-[#B91C1C]">{error}</div>
    </div>
  )
  if (!service) return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220]">
      <Navbar />
      <div className="p-8 text-[#475569]">Loading…</div>
    </div>
  )

  const icon = CAT_ICONS[service.category] ?? '📋'
  const status = computeStatus(service.schemeType, service.applicationOpenDate, service.applicationCloseDate)
  const fmt = (iso?: string) => iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'
  const hasWindow = service.applicationOpenDate || service.applicationCloseDate

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220]">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-4">
        <Link to="/services" className="text-[#1D4ED8] hover:underline text-sm mb-5 inline-flex items-center gap-1">
          ← Back to services
        </Link>

        <div className="bg-white dark:bg-[#111A2E] rounded-2xl shadow-sm border border-[#E2E8F0] dark:border-[#22304A] overflow-hidden">
          <div className="bg-gradient-to-r from-[#1E3A8A] to-[#1D4ED8] text-white p-6">
            <div className="flex items-start gap-4">
              <div className="text-4xl">{icon}</div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="text-xs bg-white/20 px-2 py-1 rounded-full text-blue-100">
                    {service.category.replace('_', ' ')}
                  </span>
                  <SchemeStatusBadge
                    schemeType={service.schemeType}
                    applicationOpenDate={service.applicationOpenDate}
                    applicationCloseDate={service.applicationCloseDate}
                    size="md"
                  />
                </div>
                <h1 className="text-2xl font-bold">{service.serviceName}</h1>
                <p className="text-blue-200 text-sm mt-1">{service.authority}</p>
              </div>
            </div>
          </div>

          {/* Application Window Banner */}
          {hasWindow && (
            <div className={`px-6 py-3 border-b flex flex-wrap items-center gap-4 text-sm ${
              status === 'CLOSING_SOON' ? 'bg-[#FEF3C7] border-[#FDE68A]' :
              status === 'CLOSED'       ? 'bg-[#FEE2E2] border-[#FCA5A5]' :
              status === 'UPCOMING'     ? 'bg-[#DBEAFE] border-[#BFDBFE]' :
                                          'bg-[#DCFCE7] border-[#86EFAC]'
            }`}>
              <span className="font-medium text-[#0F172A]">Application Window:</span>
              {service.applicationOpenDate && (
                <span className="text-[#475569]">Opens: <strong>{fmt(service.applicationOpenDate)}</strong></span>
              )}
              {service.applicationCloseDate && (
                <span className="text-[#475569]">Deadline: <strong>{fmt(service.applicationCloseDate)}</strong></span>
              )}
              {status === 'CLOSING_SOON' && (
                <span className="text-[#B45309] font-semibold">⚠ Closing soon — apply now!</span>
              )}
            </div>
          )}

          <div className="p-6 space-y-6">
            <p className="text-[#475569] dark:text-[#9AA8BF]">{service.description}</p>

            {/* Benefits section */}
            {(service.benefits || service.maxBenefitAmount) && (
              <section>
                <h2 className="font-semibold text-[#0F172A] dark:text-[#E5EAF3] mb-3 flex items-center gap-2">
                  <span>💰</span> Benefits
                </h2>
                <div className="bg-[#DCFCE7] border border-[#86EFAC] rounded-xl p-4">
                  {service.benefits && (
                    <p className="text-[#475569] text-sm">{service.benefits}</p>
                  )}
                  {service.maxBenefitAmount && (
                    <p className="text-[#15803D] font-semibold mt-2">
                      Maximum benefit: ₹{service.maxBenefitAmount.toLocaleString('en-IN')}
                    </p>
                  )}
                </div>
              </section>
            )}

            {(service.eligibilityRules?.length ?? 0) > 0 && (
              <section>
                <h2 className="font-semibold text-[#0F172A] dark:text-[#E5EAF3] mb-3 flex items-center gap-2">
                  <span>✅</span> Eligibility Criteria
                </h2>
                <ul className="space-y-2">
                  {service.eligibilityRules!.map((r, i) => (
                    <li key={i} className="flex items-start gap-3 bg-[#DCFCE7] rounded-lg px-4 py-2.5">
                      <span className="text-[#15803D] mt-0.5 shrink-0">✓</span>
                      <span className="text-sm text-[#475569]">{r.description}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {(service.requiredDocuments?.length ?? 0) > 0 && (
              <section>
                <h2 className="font-semibold text-[#0F172A] dark:text-[#E5EAF3] mb-3 flex items-center gap-2">
                  <span>📄</span> Required Documents
                </h2>
                <div className="grid grid-cols-2 gap-2">
                  {service.requiredDocuments!.map((d, i) => (
                    <div key={i} className="flex items-center gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2">
                      <span className="text-[#475569] text-xs">•</span>
                      <span className="text-sm text-[#475569]">{d}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Key Dates */}
            {hasWindow && (
              <section>
                <h2 className="font-semibold text-[#0F172A] dark:text-[#E5EAF3] mb-3 flex items-center gap-2">
                  <span>📅</span> Key Dates
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  {service.applicationOpenDate && (
                    <div className="bg-[#DBEAFE] border border-[#BFDBFE] rounded-xl p-3 text-center">
                      <p className="text-xs text-[#1D4ED8] font-medium uppercase tracking-wide mb-1">Application Opens</p>
                      <p className="font-semibold text-[#0F172A] text-sm">{fmt(service.applicationOpenDate)}</p>
                    </div>
                  )}
                  {service.applicationCloseDate && (
                    <div className={`border rounded-xl p-3 text-center ${
                      status === 'CLOSING_SOON' ? 'bg-[#FEF3C7] border-[#FDE68A]' :
                      status === 'CLOSED'       ? 'bg-[#FEE2E2] border-[#FCA5A5]' :
                                                  'bg-[#F1F5F9] border-[#CBD5E1]'
                    }`}>
                      <p className={`text-xs font-medium uppercase tracking-wide mb-1 ${
                        status === 'CLOSING_SOON' ? 'text-[#B45309]' :
                        status === 'CLOSED'       ? 'text-[#B91C1C]' : 'text-[#475569]'
                      }`}>Last Date to Apply</p>
                      <p className="font-semibold text-[#0F172A] text-sm">{fmt(service.applicationCloseDate)}</p>
                    </div>
                  )}
                </div>
              </section>
            )}

            <div className="flex gap-3 pt-2 flex-wrap">
              <Link to={`/eligibility/${service.serviceCode}`}
                className="inline-flex items-center gap-2 bg-[#15803D] text-white px-5 py-2.5 rounded-xl hover:bg-green-700 text-sm font-medium transition-colors">
                Check My Eligibility
              </Link>
              {isClosed(service.applicationCloseDate) ? (
                <div className="inline-flex items-center gap-2 bg-[#F1F5F9] text-[#94A3B8] px-5 py-2.5 rounded-xl text-sm font-medium border border-[#E2E8F0]">
                  Applications Closed
                </div>
              ) : (
                <a href={service.applyUrl || service.applicationUrl} target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-[#0F766E] text-white px-5 py-2.5 rounded-xl hover:bg-teal-700 text-sm font-medium transition-colors">
                  Apply Now ↗
                </a>
              )}
              <a href={service.applicationUrl} target="_blank" rel="noreferrer"
                className="inline-flex items-center gap-2 bg-[#1D4ED8] text-white px-5 py-2.5 rounded-xl hover:bg-blue-800 text-sm font-medium transition-colors">
                Official Portal
              </a>
            </div>

            <p className="text-xs text-[#475569] border-t border-[#E2E8F0] pt-4">
              AI-aggregated data. Always verify eligibility, deadlines, and required documents at the official portal before applying.{' '}
              <a href={service.applicationUrl} target="_blank" rel="noreferrer"
                className="text-[#1D4ED8] hover:underline">
                {service.applicationUrl}
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
