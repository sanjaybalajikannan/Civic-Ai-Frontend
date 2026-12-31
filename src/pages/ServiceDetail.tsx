import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { servicesApi, type PublicService } from '../api/services'
import Navbar from '../components/Navbar'
import SchemeStatusBadge, { computeStatus } from '../components/SchemeStatusBadge'

const CAT_AVATAR: Record<string, { abbr: string; grad: string }> = {
  EDUCATION:    { abbr: 'Ed', grad: 'from-blue-500 to-cyan-500' },
  HEALTH:       { abbr: 'Hl', grad: 'from-rose-500 to-pink-500' },
  AGRICULTURE:  { abbr: 'Ag', grad: 'from-green-600 to-emerald-500' },
  EMPLOYMENT:   { abbr: 'Em', grad: 'from-indigo-600 to-violet-500' },
  HOUSING:      { abbr: 'Ho', grad: 'from-amber-500 to-orange-500' },
  WOMEN_WELFARE:{ abbr: 'Wm', grad: 'from-fuchsia-500 to-purple-500' },
  DISABILITY:   { abbr: 'Di', grad: 'from-teal-600 to-cyan-500' },
}
const DEFAULT_CAT = { abbr: 'Sv', grad: 'from-indigo-500 to-violet-500' }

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
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
      <Navbar />
      <div className="max-w-3xl mx-auto p-8 text-center">
        <p className="text-red-600 dark:text-red-400 mb-3">{error}</p>
        <Link to="/services" className="text-indigo-600 dark:text-indigo-400 hover:underline text-sm">← Back to services</Link>
      </div>
    </div>
  )
  if (!service) return (
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
      <Navbar />
      <div className="max-w-3xl mx-auto p-8 text-zinc-500">Loading…</div>
    </div>
  )

  const cat = CAT_AVATAR[service.category] ?? DEFAULT_CAT
  const status = computeStatus(service.schemeType, service.applicationOpenDate, service.applicationCloseDate)
  const fmt = (iso?: string) => iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'
  const hasWindow = service.applicationOpenDate || service.applicationCloseDate

  const windowCls = status === 'CLOSING_SOON'
    ? 'bg-amber-50 dark:bg-amber-950/20 border-b border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400'
    : status === 'CLOSED'
    ? 'bg-red-50 dark:bg-red-950/20 border-b border-red-200 dark:border-red-800 text-red-700 dark:text-red-400'
    : status === 'UPCOMING'
    ? 'bg-indigo-50 dark:bg-indigo-950/20 border-b border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-400'
    : 'bg-emerald-50 dark:bg-emerald-950/20 border-b border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400'

  return (
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
      <Navbar />

      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-violet-900 to-indigo-900 text-white px-4 py-10">
        <div className="dot-grid absolute inset-0 opacity-20" />
        <div className="absolute -top-16 -right-16 w-80 h-80 bg-indigo-500/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-violet-500/15 rounded-full blur-3xl" />
        <div className="max-w-3xl mx-auto relative">
          <Link to="/services" className="inline-flex items-center gap-1 text-indigo-300 hover:text-white text-sm mb-5 transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
            Back to services
          </Link>
          <div className="flex items-start gap-4">
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${cat.grad} flex items-center justify-center text-white font-bold text-lg shrink-0 shadow-lg`}>
              {cat.abbr}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-xs bg-white/15 border border-white/20 px-2.5 py-0.5 rounded-full text-indigo-200">
                  {service.category.replace('_', ' ')}
                </span>
                <SchemeStatusBadge
                  schemeType={service.schemeType}
                  applicationOpenDate={service.applicationOpenDate}
                  applicationCloseDate={service.applicationCloseDate}
                  size="md"
                />
              </div>
              <h1 className="text-2xl font-bold leading-tight">{service.serviceName}</h1>
              <p className="text-indigo-200/80 text-sm mt-1">{service.authority}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">

        {/* Application Window Banner */}
        {hasWindow && (
          <div className={`glass rounded-2xl overflow-hidden`}>
            <div className={`px-5 py-3 flex flex-wrap items-center gap-4 text-sm ${windowCls}`}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              <span className="font-medium">Application Window</span>
              {service.applicationOpenDate && (
                <span>Opens: <strong>{fmt(service.applicationOpenDate)}</strong></span>
              )}
              {service.applicationCloseDate && (
                <span>Deadline: <strong>{fmt(service.applicationCloseDate)}</strong></span>
              )}
              {status === 'CLOSING_SOON' && (
                <span className="font-semibold">Closing soon — apply now!</span>
              )}
            </div>
          </div>
        )}

        {/* Main card */}
        <div className="glass rounded-2xl overflow-hidden">
          <div className="p-6 space-y-6">
            <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{service.description}</p>

            {/* Benefits */}
            {(service.benefits || service.maxBenefitAmount) && (
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.5"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>
                  </div>
                  <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Benefits</h2>
                </div>
                <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4">
                  {service.benefits && <p className="text-zinc-600 dark:text-zinc-400 text-sm">{service.benefits}</p>}
                  {service.maxBenefitAmount && (
                    <p className="text-emerald-700 dark:text-emerald-400 font-semibold mt-2 text-sm">
                      Maximum benefit: ₹{service.maxBenefitAmount.toLocaleString('en-IN')}
                    </p>
                  )}
                </div>
              </section>
            )}

            {/* Eligibility rules */}
            {(service.eligibilityRules?.length ?? 0) > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  </div>
                  <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Eligibility Criteria</h2>
                </div>
                <ul className="space-y-2">
                  {service.eligibilityRules!.map((r, i) => (
                    <li key={i} className="flex items-start gap-3 bg-indigo-50/60 dark:bg-indigo-950/20 rounded-xl px-4 py-2.5">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2.5" className="mt-0.5 shrink-0"><polyline points="20 6 9 17 4 12"/></svg>
                      <span className="text-sm text-zinc-600 dark:text-zinc-400">{r.description}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Required documents */}
            {(service.requiredDocuments?.length ?? 0) > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 rounded-lg bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="2.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                  </div>
                  <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Required Documents</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {service.requiredDocuments!.map((d, i) => (
                    <div key={i} className="flex items-center gap-2 bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                      <span className="text-sm text-zinc-700 dark:text-zinc-300">{d}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Key Dates */}
            {hasWindow && (
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 rounded-lg bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                  </div>
                  <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Key Dates</h2>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {service.applicationOpenDate && (
                    <div className="bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 rounded-xl p-3 text-center">
                      <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium uppercase tracking-wide mb-1">Application Opens</p>
                      <p className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">{fmt(service.applicationOpenDate)}</p>
                    </div>
                  )}
                  {service.applicationCloseDate && (
                    <div className={`border rounded-xl p-3 text-center ${
                      status === 'CLOSING_SOON'
                        ? 'bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800'
                        : status === 'CLOSED'
                        ? 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800'
                        : 'bg-indigo-50/60 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-900/30'
                    }`}>
                      <p className={`text-xs font-medium uppercase tracking-wide mb-1 ${
                        status === 'CLOSING_SOON' ? 'text-amber-600 dark:text-amber-400' :
                        status === 'CLOSED' ? 'text-red-600 dark:text-red-400' :
                        'text-indigo-600 dark:text-indigo-400'
                      }`}>Last Date to Apply</p>
                      <p className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">{fmt(service.applicationCloseDate)}</p>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* CTAs */}
            <div className="flex gap-3 pt-2 flex-wrap">
              <Link to={`/eligibility/${service.serviceCode}`}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-all">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                Check My Eligibility
              </Link>
              {isClosed(service.applicationCloseDate) ? (
                <div className="inline-flex items-center gap-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 px-5 py-2.5 rounded-xl text-sm font-medium border border-zinc-200 dark:border-zinc-700">
                  Applications Closed
                </div>
              ) : (
                <a href={service.applyUrl || service.applicationUrl} target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-all">
                  Apply Now
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                </a>
              )}
              <a href={service.applicationUrl} target="_blank" rel="noreferrer"
                className="inline-flex items-center gap-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all hover:border-indigo-300">
                Official Portal
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
              </a>
            </div>

            <p className="text-xs text-zinc-500 dark:text-zinc-400 border-t border-zinc-200 dark:border-zinc-800 pt-4">
              AI-aggregated data. Always verify eligibility, deadlines, and required documents at the official portal before applying.{' '}
              <a href={service.applicationUrl} target="_blank" rel="noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline">
                {service.applicationUrl}
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
