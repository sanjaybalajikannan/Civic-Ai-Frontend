import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../api/client'
import Navbar from '../components/Navbar'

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
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
    <polyline points="22 4 12 14.01 9 11.01"/>
  </svg>
)
const IcoXCircle = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <circle cx="12" cy="12" r="10"/>
    <line x1="15" y1="9" x2="9" y2="15"/>
    <line x1="9" y1="9" x2="15" y2="15"/>
  </svg>
)
const IcoInfo = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="8" x2="12" y2="12"/>
    <line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
)

const STATUS_STYLES: Record<EligibilityStatus, {
  grad: string; bg: string; border: string; text: string; label: string
  Icon: () => JSX.Element
}> = {
  POTENTIALLY_ELIGIBLE: {
    grad: 'from-emerald-600 to-teal-600',
    bg: 'bg-emerald-50 dark:bg-emerald-950/20',
    border: 'border-emerald-200 dark:border-emerald-800',
    text: 'text-emerald-700 dark:text-emerald-400',
    label: 'Potentially Eligible',
    Icon: IcoCheckCircle,
  },
  NOT_ELIGIBLE: {
    grad: 'from-rose-600 to-red-600',
    bg: 'bg-red-50 dark:bg-red-950/20',
    border: 'border-red-200 dark:border-red-800',
    text: 'text-red-700 dark:text-red-400',
    label: 'Not Eligible',
    Icon: IcoXCircle,
  },
  PENDING_REVIEW: {
    grad: 'from-amber-500 to-orange-500',
    bg: 'bg-amber-50 dark:bg-amber-950/20',
    border: 'border-amber-200 dark:border-amber-800',
    text: 'text-amber-700 dark:text-amber-400',
    label: 'Pending Review',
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
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
      <Navbar />
      <div className="max-w-2xl mx-auto p-8 text-center">
        <div className="glass rounded-2xl p-8">
          <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
          <Link to="/services" className="text-indigo-600 dark:text-indigo-400 hover:underline text-sm">← Back to services</Link>
        </div>
      </div>
    </div>
  )

  if (!result) return (
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
      <Navbar />
      <div className="flex items-center justify-center py-20 text-zinc-500 dark:text-zinc-400">Checking eligibility…</div>
    </div>
  )

  const style = STATUS_STYLES[result.status]

  return (
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
      <Navbar />

      {/* Status Hero */}
      <div className={`relative overflow-hidden bg-gradient-to-br ${style.grad} text-white px-4 py-10`}>
        <div className="dot-grid absolute inset-0 opacity-20" />
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        <div className="max-w-2xl mx-auto relative">
          <Link to={`/services/${serviceCode}`} className="inline-flex items-center gap-1 text-white/70 hover:text-white text-sm mb-5 transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
            Back to service
          </Link>
          <p className="text-sm text-white/70 mb-2">{result.serviceName}</p>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
              <style.Icon />
            </div>
            <h1 className="text-2xl font-bold">{style.label}</h1>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">

        {/* Rules Met */}
        {result.matchedRules.length > 0 && (
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
              <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm uppercase tracking-wide">Rules Met</h2>
            </div>
            <ul className="space-y-2">
              {result.matchedRules.map((r, i) => (
                <li key={i} className="flex items-start gap-3 bg-emerald-50/80 dark:bg-emerald-950/20 rounded-xl px-4 py-2.5">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.5" className="mt-0.5 shrink-0"><polyline points="20 6 9 17 4 12"/></svg>
                  <span className="text-sm text-zinc-700 dark:text-zinc-300">{r}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Rules Not Met */}
        {result.failedRules.length > 0 && (
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-6 h-6 rounded-lg bg-red-100 dark:bg-red-900/40 flex items-center justify-center">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </div>
              <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm uppercase tracking-wide">Rules Not Met</h2>
            </div>
            <ul className="space-y-2">
              {result.failedRules.map((r, i) => (
                <li key={i} className="flex items-start gap-3 bg-red-50/80 dark:bg-red-950/20 rounded-xl px-4 py-2.5">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2.5" className="mt-0.5 shrink-0"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  <span className="text-sm text-zinc-700 dark:text-zinc-300">{r}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Pending rules */}
        {result.pendingRules.length > 0 && (
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-6 h-6 rounded-lg bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              </div>
              <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm uppercase tracking-wide">Needs More Information</h2>
            </div>
            <ul className="space-y-2">
              {result.pendingRules.map((r, i) => (
                <li key={i} className="flex items-start gap-3 bg-amber-50/80 dark:bg-amber-950/20 rounded-xl px-4 py-2.5">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2.5" className="mt-0.5 shrink-0"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  <span className="text-sm text-zinc-700 dark:text-zinc-300">{r}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4">
              <Link to="/profile"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-4 py-2 rounded-xl font-semibold text-sm transition-all">
                Complete your profile to improve accuracy
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </Link>
            </div>
          </div>
        )}

        {/* Disclaimer */}
        <div className="glass rounded-2xl px-6 py-4">
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">{result.disclaimer}</p>
        </div>
      </div>
    </div>
  )
}
