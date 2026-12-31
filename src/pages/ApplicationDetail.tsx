import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { applicationsApi, type Application } from '../api/applications'
import { servicesApi, type PublicService } from '../api/services'
import Navbar from '../components/Navbar'

const IcoCheck  = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
const IcoX      = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
const IcoLoader = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
const IcoFile   = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
const IcoArrow  = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>

const STATUS_CONFIG: Record<string, { color: string; bg: string; label: string; Icon: () => JSX.Element }> = {
  DRAFT:        { color: 'text-zinc-600 dark:text-zinc-400',         bg: 'bg-zinc-100 dark:bg-zinc-800',              label: 'Draft',        Icon: IcoFile   },
  SUBMITTED:    { color: 'text-indigo-700 dark:text-indigo-300',     bg: 'bg-indigo-100 dark:bg-indigo-900/40',       label: 'Submitted',    Icon: IcoLoader },
  UNDER_REVIEW: { color: 'text-amber-700 dark:text-amber-300',       bg: 'bg-amber-100 dark:bg-amber-900/40',         label: 'Under Review', Icon: IcoLoader },
  APPROVED:     { color: 'text-emerald-700 dark:text-emerald-300',   bg: 'bg-emerald-100 dark:bg-emerald-900/40',     label: 'Approved',     Icon: IcoCheck  },
  REJECTED:     { color: 'text-red-700 dark:text-red-300',           bg: 'bg-red-100 dark:bg-red-900/40',             label: 'Rejected',     Icon: IcoX      },
}

const TIMELINE_STATUS_ICON: Record<string, () => JSX.Element> = {
  DRAFT: IcoFile, SUBMITTED: IcoLoader, UNDER_REVIEW: IcoLoader, APPROVED: IcoCheck, REJECTED: IcoX,
}

export default function ApplicationDetail() {
  const { applicationId } = useParams<{ applicationId: string }>()
  const [app, setApp] = useState<Application | null>(null)
  const [service, setService] = useState<PublicService | null>(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!applicationId) return
    applicationsApi.get(applicationId).then(a => {
      setApp(a)
      if (a.serviceCode) {
        servicesApi.get(a.serviceCode).then(setService).catch(() => {})
      }
    }).catch(e => setError(e.message))
  }, [applicationId])

  async function submitApplication() {
    if (!app) return
    setSubmitting(true)
    try {
      const updated = await applicationsApi.updateStatus(app.id, 'SUBMITTED', 'Submitted by citizen')
      setApp(updated)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to submit')
    } finally {
      setSubmitting(false)
    }
  }

  if (error) return (
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
      <Navbar />
      <div className="max-w-2xl mx-auto p-8 text-center">
        <p className="text-red-600 dark:text-red-400 mb-3">{error}</p>
        <Link to="/applications" className="text-indigo-600 dark:text-indigo-400 hover:underline text-sm">← Back to applications</Link>
      </div>
    </div>
  )

  if (!app) return (
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
      <Navbar />
      <div className="max-w-2xl mx-auto p-8 text-zinc-500">Loading…</div>
    </div>
  )

  const status = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.DRAFT

  return (
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
      <Navbar />

      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-violet-900 to-indigo-900 text-white px-4 py-10">
        <div className="dot-grid absolute inset-0 opacity-20" />
        <div className="absolute -top-16 -right-16 w-80 h-80 bg-indigo-500/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-violet-500/15 rounded-full blur-3xl" />
        <div className="max-w-2xl mx-auto relative">
          <Link to="/applications" className="inline-flex items-center gap-1 text-indigo-300 hover:text-white text-sm mb-5 transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
            My Applications
          </Link>
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-block bg-white/15 border border-white/20 text-indigo-200 text-xs px-3 py-1 rounded-full mb-2">
                Application #{app.id.slice(-8).toUpperCase()}
              </span>
              <h1 className="text-xl font-bold leading-tight">{app.serviceName}</h1>
              {service && <p className="text-indigo-200/80 text-sm mt-1">{service.authority}</p>}
            </div>
            <span className={`inline-flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-full shrink-0 ${status.bg} ${status.color}`}>
              <status.Icon />
              {status.label}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">

        {/* Draft action banner */}
        {app.status === 'DRAFT' && (
          <div className="glass rounded-2xl overflow-hidden">
            <div className="bg-amber-50 dark:bg-amber-950/20 border-b border-amber-200 dark:border-amber-800 px-6 py-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-amber-800 dark:text-amber-300 text-sm">Complete your application</p>
                <p className="text-xs text-amber-700 dark:text-amber-400 opacity-80 mt-0.5">Review the required documents below, then submit</p>
              </div>
              <button onClick={submitApplication} disabled={submitting}
                className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-5 py-2 rounded-xl disabled:opacity-50 text-sm font-semibold transition-all shrink-0">
                {submitting ? 'Submitting…' : 'Submit Application'}
              </button>
            </div>
          </div>
        )}

        {/* Approved banner */}
        {app.status === 'APPROVED' && (
          <div className="glass rounded-2xl overflow-hidden">
            <div className="bg-emerald-50 dark:bg-emerald-950/20 border-b border-emerald-200 dark:border-emerald-800 px-6 py-3 text-emerald-700 dark:text-emerald-400 text-sm font-medium flex items-center gap-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              Congratulations! Your application has been approved.
            </div>
          </div>
        )}

        {/* Rejected banner */}
        {app.status === 'REJECTED' && (
          <div className="glass rounded-2xl overflow-hidden">
            <div className="bg-red-50 dark:bg-red-950/20 border-b border-red-200 dark:border-red-800 px-6 py-3 text-red-700 dark:text-red-400 text-sm flex items-center justify-between gap-3">
              <span>Your application was not approved.</span>
              <Link to="/ai" className="underline font-medium flex items-center gap-1">Ask AI for alternatives <IcoArrow /></Link>
            </div>
          </div>
        )}

        {/* Required documents */}
        {service?.requiredDocuments && service.requiredDocuments.length > 0 && (
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-6 h-6 rounded-lg bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="2.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              </div>
              <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Required Documents</h2>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4 ml-8">Have these documents ready before submitting your application</p>
            <div className="space-y-2">
              {service.requiredDocuments.map((doc, i) => (
                <div key={i} className="flex items-center gap-3 bg-indigo-50/60 dark:bg-indigo-950/20 rounded-xl p-3">
                  <div className="w-5 h-5 rounded-full border-2 border-indigo-500 flex items-center justify-center shrink-0">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                  </div>
                  <span className="text-sm text-zinc-700 dark:text-zinc-300 flex-1">{doc}</span>
                  <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-800">Required</span>
                </div>
              ))}
            </div>
            {app.status === 'DRAFT' && (
              <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-xl">
                <p className="text-xs text-amber-700 dark:text-amber-400">
                  <strong>Tip:</strong> Upload your documents once in your profile — they'll be reusable for all future applications.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Eligibility criteria */}
        {service?.eligibilityRules && service.eligibilityRules.length > 0 && (
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Eligibility Criteria</h2>
            </div>
            <div className="space-y-2">
              {service.eligibilityRules.map((rule, i) => (
                <div key={i} className="flex items-start gap-3 bg-indigo-50/60 dark:bg-indigo-950/20 rounded-xl px-4 py-2.5">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2.5" className="mt-0.5 shrink-0"><polyline points="20 6 9 17 4 12"/></svg>
                  <span className="text-sm text-zinc-600 dark:text-zinc-400">{rule.description}</span>
                </div>
              ))}
            </div>
            <Link to={`/eligibility/${app.serviceCode}`}
              className="mt-4 inline-flex items-center gap-1 text-sm text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
              Check my eligibility again <IcoArrow />
            </Link>
          </div>
        )}

        {/* Benefits */}
        {service?.benefits && (
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.5"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>
              </div>
              <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Benefits</h2>
            </div>
            <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">{service.benefits}</p>
              {service.maxBenefitAmount && (
                <p className="text-emerald-700 dark:text-emerald-400 font-semibold mt-2 text-sm">
                  Maximum benefit: ₹{service.maxBenefitAmount.toLocaleString('en-IN')}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Timeline */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
            </div>
            <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Application Timeline</h2>
          </div>
          <div className="relative">
            {app.timeline.map((event, i) => {
              const TIcon = TIMELINE_STATUS_ICON[event.status] ?? IcoFile
              return (
                <div key={i} className="flex gap-4 pb-6 last:pb-0 relative">
                  {i < app.timeline.length - 1 && (
                    <div className="absolute left-4 top-8 bottom-0 w-0.5 bg-zinc-200 dark:bg-zinc-700" />
                  )}
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shrink-0 z-10">
                    <TIcon />
                  </div>
                  <div className="flex-1 pt-1">
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {event.status.replace(/_/g, ' ')}
                    </p>
                    {event.note && (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{event.note}</p>
                    )}
                    <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
                      {new Date(event.timestamp).toLocaleString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
