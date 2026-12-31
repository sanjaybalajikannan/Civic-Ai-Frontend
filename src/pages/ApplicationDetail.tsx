import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { applicationsApi, type Application } from '../api/applications'
import { servicesApi, type PublicService } from '../api/services'

const IcoCheck  = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
const IcoX      = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
const IcoLoader = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
const IcoFile   = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
const IcoArrow  = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>

const STATUS_CONFIG: Record<string, { badgeClass: string; label: string; Icon: () => JSX.Element; step: number }> = {
  DRAFT:        { badgeClass: 'bg-zinc-800 text-zinc-400 border border-zinc-700',                label: 'Draft',        Icon: IcoFile,   step: 0 },
  SUBMITTED:    { badgeClass: 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/20',    label: 'Submitted',    Icon: IcoLoader, step: 1 },
  UNDER_REVIEW: { badgeClass: 'bg-sky-500/15 text-sky-400 border border-sky-500/20',             label: 'Under Review', Icon: IcoLoader, step: 2 },
  APPROVED:     { badgeClass: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20', label: 'Approved',     Icon: IcoCheck,  step: 3 },
  REJECTED:     { badgeClass: 'bg-rose-500/15 text-rose-400 border border-rose-500/20',          label: 'Rejected',     Icon: IcoX,      step: 3 },
}

const TIMELINE_STEPS = [
  { key: 'SUBMITTED',    label: 'Application Submitted', subtitle: 'Your application was received' },
  { key: 'UNDER_REVIEW', label: 'Under Review',          subtitle: 'Being reviewed by authorities' },
  { key: 'APPROVED',     label: 'Decision Made',         subtitle: 'Application processed'         },
]

const STATUS_ORDER = ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED']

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
    <div className="min-h-full bg-zinc-950 flex items-center justify-center p-8">
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-8 text-center max-w-sm w-full">
        <div className="w-12 h-12 rounded-full bg-rose-500/15 flex items-center justify-center mx-auto mb-4">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-rose-400">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        <p className="text-rose-400 mb-4 text-sm">{error}</p>
        <Link to="/applications" className="text-indigo-400 hover:text-indigo-300 text-sm transition-colors">← Back to applications</Link>
      </div>
    </div>
  )

  if (!app) return (
    <div className="min-h-full bg-zinc-950 flex items-center justify-center">
      <div className="text-zinc-500 text-sm">Loading application…</div>
    </div>
  )

  const status = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.DRAFT
  const currentStep = STATUS_ORDER.indexOf(app.status)

  return (
    <div className="min-h-full bg-zinc-950">

      {/* ── Back + Header ─────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden px-6 pt-8 pb-8">
        <div className="absolute -top-10 right-1/4 w-72 h-72 bg-indigo-600/8 rounded-full blur-3xl pointer-events-none" />
        <div className="relative">
          <Link to="/applications"
            className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 transition-colors mb-6">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
            Back to Applications
          </Link>

          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <span className="inline-block bg-zinc-800 border border-zinc-700 text-zinc-400 text-xs px-3 py-1 rounded-lg mb-3 font-mono">
                #{app.id.slice(-8).toUpperCase()}
              </span>
              <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight leading-tight max-w-xl">
                {app.serviceName}
              </h1>
              {service && <p className="text-zinc-500 text-sm mt-2">{service.authority}</p>}
              <p className="text-zinc-600 text-xs mt-1">
                Applied {new Date(app.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
            <span className={`inline-flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-xl font-semibold ${status.badgeClass}`}>
              <status.Icon />{status.label}
            </span>
          </div>
        </div>
      </div>

      <div className="px-6 pb-10 space-y-5">

        {/* ── Draft action banner ──────────────────────────────────────────── */}
        {app.status === 'DRAFT' && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="font-semibold text-amber-300 text-sm">Complete your application</p>
              <p className="text-xs text-amber-500/80 mt-0.5">Review the required documents below, then submit</p>
            </div>
            <button onClick={submitApplication} disabled={submitting}
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-5 py-2.5 rounded-xl disabled:opacity-50 text-sm font-semibold transition-all shadow-lg shadow-emerald-500/20 shrink-0">
              {submitting ? 'Submitting…' : 'Submit Application'}
            </button>
          </div>
        )}

        {/* ── Approved banner ──────────────────────────────────────────────── */}
        {app.status === 'APPROVED' && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-emerald-400"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <p className="text-emerald-400 text-sm font-medium">Congratulations! Your application has been approved.</p>
          </div>
        )}

        {/* ── Rejected banner ──────────────────────────────────────────────── */}
        {app.status === 'REJECTED' && (
          <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-rose-500/20 flex items-center justify-center shrink-0">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-rose-400"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </div>
              <p className="text-rose-400 text-sm">Your application was not approved.</p>
            </div>
            <Link to="/ai" className="flex items-center gap-1.5 text-sm text-indigo-400 hover:text-indigo-300 font-medium transition-colors shrink-0">
              Ask AI for alternatives <IcoArrow />
            </Link>
          </div>
        )}

        {/* ── Application Journey Timeline ─────────────────────────────────── */}
        <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-6">Application Journey</h2>
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-px bg-zinc-800" />
            {TIMELINE_STEPS.map((step, i) => {
              const stepOrder = STATUS_ORDER.indexOf(step.key)
              const completed = currentStep >= stepOrder && app.status !== 'REJECTED'
              const isRejected = app.status === 'REJECTED' && step.key === 'APPROVED'
              const timelineEvent = app.timeline?.find(t => t.status === step.key)
              return (
                <div key={step.key} className="relative flex gap-4 pb-6 last:pb-0">
                  <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center shrink-0 z-10 transition-all ${
                    isRejected
                      ? 'bg-rose-500/20 border-rose-500 text-rose-400'
                      : completed
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'bg-zinc-900 border-zinc-700 text-zinc-600'
                  }`}>
                    {isRejected
                      ? <IcoX />
                      : completed
                        ? <IcoCheck />
                        : <span className="text-xs font-bold">{i + 1}</span>}
                  </div>
                  <div className="pt-1 flex-1">
                    <p className={`text-sm font-semibold ${completed || isRejected ? 'text-white' : 'text-zinc-500'}`}>
                      {step.label}
                    </p>
                    <p className="text-xs text-zinc-600 mt-0.5">
                      {timelineEvent
                        ? new Date(timelineEvent.timestamp).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                        : step.subtitle}
                    </p>
                    {timelineEvent?.note && (
                      <p className="text-xs text-zinc-500 mt-1 italic">{timelineEvent.note}</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* ── Full Timeline Events ─────────────────────────────────────────── */}
        {app.timeline && app.timeline.length > 0 && (
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white mb-5">Activity Log</h2>
            <div className="relative">
              {app.timeline.map((event, i) => {
                const TIcon = TIMELINE_STATUS_ICON[event.status] ?? IcoFile
                return (
                  <div key={i} className="flex gap-4 pb-5 last:pb-0 relative">
                    {i < app.timeline.length - 1 && (
                      <div className="absolute left-4 top-8 bottom-0 w-px bg-zinc-800" />
                    )}
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-600/40 to-violet-600/40 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0 z-10">
                      <TIcon />
                    </div>
                    <div className="flex-1 pt-1">
                      <p className="text-sm font-semibold text-white">
                        {event.status.replace(/_/g, ' ')}
                      </p>
                      {event.note && (
                        <p className="text-xs text-zinc-400 mt-0.5">{event.note}</p>
                      )}
                      <p className="text-xs text-zinc-600 mt-1">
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
        )}

        {/* ── Required Documents ───────────────────────────────────────────── */}
        {service?.requiredDocuments && service.requiredDocuments.length > 0 && (
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-violet-500/15 flex items-center justify-center">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-violet-400">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
                </svg>
              </div>
              <div>
                <h2 className="font-bold text-white text-sm">Required Documents</h2>
                <p className="text-xs text-zinc-500 mt-0.5">Have these ready before submitting</p>
              </div>
            </div>
            <div className="space-y-2">
              {service.requiredDocuments.map((doc, i) => (
                <div key={i} className="flex items-center gap-3 bg-zinc-800/50 rounded-xl px-4 py-3">
                  <div className="w-5 h-5 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center shrink-0">
                    <IcoCheck />
                  </div>
                  <span className="text-sm text-zinc-300 flex-1">{doc}</span>
                  <span className="text-xs text-indigo-400 font-medium bg-indigo-500/10 px-2 py-0.5 rounded-lg border border-indigo-500/20">Required</span>
                </div>
              ))}
            </div>
            {app.status === 'DRAFT' && (
              <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                <p className="text-xs text-amber-400">
                  <strong>Tip:</strong> Upload your documents once in your profile — they'll be reusable for all future applications.
                </p>
              </div>
            )}
          </div>
        )}

        {/* ── Eligibility Criteria ─────────────────────────────────────────── */}
        {service?.eligibilityRules && service.eligibilityRules.length > 0 && (
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/15 flex items-center justify-center">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-indigo-400">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </div>
              <h2 className="font-bold text-white text-sm">Eligibility Criteria</h2>
            </div>
            <div className="space-y-2">
              {service.eligibilityRules.map((rule, i) => (
                <div key={i} className="flex items-start gap-3 bg-zinc-800/50 rounded-xl px-4 py-3">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-indigo-400 mt-0.5 shrink-0"><polyline points="20 6 9 17 4 12"/></svg>
                  <span className="text-sm text-zinc-400">{rule.description}</span>
                </div>
              ))}
            </div>
            <Link to={`/eligibility/${app.serviceCode}`}
              className="mt-4 inline-flex items-center gap-1.5 text-sm text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
              Check my eligibility again <IcoArrow />
            </Link>
          </div>
        )}

        {/* ── Benefits ─────────────────────────────────────────────────────── */}
        {service?.benefits && (
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-emerald-400">
                  <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
                </svg>
              </div>
              <h2 className="font-bold text-white text-sm">Benefits</h2>
            </div>
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
              <p className="text-sm text-zinc-300">{service.benefits}</p>
              {service.maxBenefitAmount && (
                <p className="text-emerald-400 font-semibold mt-3 text-sm">
                  Maximum benefit: ₹{service.maxBenefitAmount.toLocaleString('en-IN')}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
