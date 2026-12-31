import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../api/client'

type EligibilityStatus = 'POTENTIALLY_ELIGIBLE' | 'NOT_ELIGIBLE' | 'PENDING_REVIEW'

interface EligibilityResult {
  serviceCode: string
  serviceName: string
  status: EligibilityStatus
  matchedRules: string[]
  failedRules: string[]
  pendingRules: string[]
  disclaimer: string
}

const IcoCheckCircle = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
    <polyline points="22 4 12 14.01 9 11.01"/>
  </svg>
)
const IcoXCircle = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <circle cx="12" cy="12" r="10"/>
    <line x1="15" y1="9" x2="9" y2="15"/>
    <line x1="9" y1="9" x2="15" y2="15"/>
  </svg>
)
const IcoInfo = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="8" x2="12" y2="12"/>
    <line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
)

const STATUS_STYLES: Record<EligibilityStatus, {
  heroBg: string
  heroBorder: string
  iconBg: string
  iconColor: string
  titleColor: string
  label: string
  Icon: () => JSX.Element
}> = {
  POTENTIALLY_ELIGIBLE: {
    heroBg: 'bg-emerald-500/10',
    heroBorder: 'border-emerald-500/30',
    iconBg: 'bg-emerald-500/20',
    iconColor: 'text-emerald-400',
    titleColor: 'text-white',
    label: 'You\'re Eligible!',
    Icon: IcoCheckCircle,
  },
  NOT_ELIGIBLE: {
    heroBg: 'bg-rose-500/10',
    heroBorder: 'border-rose-500/30',
    iconBg: 'bg-rose-500/20',
    iconColor: 'text-rose-400',
    titleColor: 'text-white',
    label: 'Not Eligible',
    Icon: IcoXCircle,
  },
  PENDING_REVIEW: {
    heroBg: 'bg-amber-500/10',
    heroBorder: 'border-amber-500/30',
    iconBg: 'bg-amber-500/20',
    iconColor: 'text-amber-400',
    titleColor: 'text-white',
    label: 'Needs More Information',
    Icon: IcoInfo,
  },
}

export default function Eligibility() {
  const { serviceCode } = useParams<{ serviceCode: string }>()
  const [result, setResult] = useState<EligibilityResult | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!serviceCode) return
    api.get<EligibilityResult>(`/api/v1/eligibility/${serviceCode}`)
      .then(setResult)
      .catch(e => setError(e.message))
  }, [serviceCode])

  if (error) return (
    <div className="min-h-full bg-zinc-950 flex items-center justify-center p-8">
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-8 text-center max-w-sm w-full">
        <div className="w-12 h-12 rounded-full bg-rose-500/15 flex items-center justify-center mx-auto mb-4">
          <IcoXCircle />
        </div>
        <p className="text-rose-400 mb-5 text-sm">{error}</p>
        <Link to="/services" className="text-indigo-400 hover:text-indigo-300 text-sm transition-colors">← Back to services</Link>
      </div>
    </div>
  )

  if (!result) return (
    <div className="min-h-full bg-zinc-950 flex items-center justify-center">
      <div className="text-center">
        <div className="w-10 h-10 rounded-full border-2 border-indigo-500/30 border-t-indigo-500 animate-spin mx-auto mb-4" />
        <p className="text-zinc-500 text-sm">Checking eligibility…</p>
      </div>
    </div>
  )

  const style = STATUS_STYLES[result.status]

  return (
    <div className="min-h-full bg-zinc-950">

      {/* ── Back + Hero ───────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden px-6 pt-8 pb-8">
        <div className="absolute -top-10 left-1/4 w-80 h-80 bg-indigo-600/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-20 right-1/4 w-56 h-56 bg-emerald-600/6 rounded-full blur-3xl pointer-events-none" />
        <div className="relative">
          <Link to={`/services/${serviceCode}`}
            className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 transition-colors mb-6">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
            Back to scheme
          </Link>

          <p className="text-xs uppercase tracking-[0.2em] text-indigo-400 font-semibold mb-2">ELIGIBILITY CHECK</p>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent mb-2">
            Am I Eligible?
          </h1>
          <p className="text-zinc-500 text-sm">{result.serviceName}</p>
        </div>
      </div>

      <div className="px-6 pb-10 space-y-5">

        {/* ── Result Card ──────────────────────────────────────────────────── */}
        <div className={`${style.heroBg} border ${style.heroBorder} rounded-2xl p-8 text-center`}>
          <div className={`w-16 h-16 rounded-full ${style.iconBg} flex items-center justify-center mx-auto mb-5 ${style.iconColor}`}>
            <style.Icon />
          </div>
          <h2 className={`text-2xl font-black ${style.titleColor}`}>{style.label}</h2>
          <p className="text-zinc-400 mt-2 text-sm max-w-sm mx-auto">
            {result.status === 'POTENTIALLY_ELIGIBLE'
              ? 'Based on your profile, you meet the requirements for this scheme.'
              : result.status === 'NOT_ELIGIBLE'
                ? 'Based on your current profile, you do not meet the requirements.'
                : 'Some criteria require additional verification or profile information.'}
          </p>
          {result.status === 'POTENTIALLY_ELIGIBLE' && (
            <Link to={`/services/${serviceCode}`}
              className="inline-flex items-center gap-2 mt-6 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold rounded-xl px-6 py-2.5 text-sm transition-all shadow-lg shadow-indigo-500/20">
              Apply Now
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </Link>
          )}
        </div>

        {/* ── Rules Met ────────────────────────────────────────────────────── */}
        {result.matchedRules.length > 0 && (
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-emerald-400"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <div>
                <h2 className="font-bold text-white text-sm">Criteria Met</h2>
                <p className="text-xs text-zinc-500">{result.matchedRules.length} requirement{result.matchedRules.length !== 1 ? 's' : ''} satisfied</p>
              </div>
            </div>
            <div className="space-y-2">
              {result.matchedRules.map((r, i) => (
                <div key={i} className="flex items-start gap-3 py-3 border-b border-zinc-800/60 last:border-0">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5 text-emerald-400">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  </div>
                  <p className="text-sm text-zinc-300">{r}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Rules Not Met ─────────────────────────────────────────────────── */}
        {result.failedRules.length > 0 && (
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-rose-500/15 flex items-center justify-center">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-rose-400"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </div>
              <div>
                <h2 className="font-bold text-white text-sm">Criteria Not Met</h2>
                <p className="text-xs text-zinc-500">{result.failedRules.length} requirement{result.failedRules.length !== 1 ? 's' : ''} not satisfied</p>
              </div>
            </div>
            <div className="space-y-2">
              {result.failedRules.map((r, i) => (
                <div key={i} className="flex items-start gap-3 py-3 border-b border-zinc-800/60 last:border-0">
                  <div className="w-6 h-6 rounded-full bg-rose-500/20 flex items-center justify-center shrink-0 mt-0.5 text-rose-400">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </div>
                  <p className="text-sm text-zinc-300">{r}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Needs More Information ───────────────────────────────────────── */}
        {result.pendingRules.length > 0 && (
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 flex items-center justify-center">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-amber-400"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              </div>
              <div>
                <h2 className="font-bold text-white text-sm">Needs More Information</h2>
                <p className="text-xs text-zinc-500">{result.pendingRules.length} criteria require verification</p>
              </div>
            </div>
            <div className="space-y-2 mb-5">
              {result.pendingRules.map((r, i) => (
                <div key={i} className="flex items-start gap-3 py-3 border-b border-zinc-800/60 last:border-0">
                  <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0 mt-0.5 text-amber-400">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  </div>
                  <p className="text-sm text-zinc-300">{r}</p>
                </div>
              ))}
            </div>
            <Link to="/profile"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-lg shadow-indigo-500/20">
              Complete your profile to improve accuracy
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </Link>
          </div>
        )}

        {/* ── Disclaimer ───────────────────────────────────────────────────── */}
        <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-2xl px-5 py-4">
          <div className="flex items-start gap-3">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-500 shrink-0 mt-0.5">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <p className="text-xs text-zinc-500 leading-relaxed">{result.disclaimer}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
