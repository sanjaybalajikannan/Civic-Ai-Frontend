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

const STATUS_STYLES: Record<EligibilityStatus, { bg: string; border: string; text: string; label: string; icon: string }> = {
  POTENTIALLY_ELIGIBLE: { bg: 'bg-[#DCFCE7]', border: 'border-[#86EFAC]', text: 'text-[#15803D]', label: 'Potentially Eligible', icon: '✅' },
  NOT_ELIGIBLE:         { bg: 'bg-[#FEE2E2]', border: 'border-[#FCA5A5]', text: 'text-[#B91C1C]', label: 'Not Eligible',         icon: '❌' },
  PENDING_REVIEW:       { bg: 'bg-[#FEF3C7]', border: 'border-[#FDE68A]', text: 'text-[#B45309]', label: 'Pending Review',       icon: '🔍' },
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
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220]">
      <Navbar />
      <div className="flex items-center justify-center py-20">
        <div className="bg-white dark:bg-[#111A2E] p-8 rounded-2xl shadow-sm border border-[#E2E8F0] dark:border-[#22304A] max-w-md text-center">
          <p className="text-[#B91C1C] mb-4">{error}</p>
          <Link to="/services" className="text-[#1D4ED8] hover:underline text-sm">← Back to services</Link>
        </div>
      </div>
    </div>
  )

  if (!result) return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220]">
      <Navbar />
      <div className="flex items-center justify-center py-20">
        <p className="text-[#475569] dark:text-[#9AA8BF]">Checking eligibility…</p>
      </div>
    </div>
  )

  const style = STATUS_STYLES[result.status]

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220]">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-4">
        <Link to={`/services/${serviceCode}`} className="text-[#1D4ED8] hover:underline text-sm mb-5 inline-flex items-center gap-1">
          ← Back to service
        </Link>

        <div className={`border rounded-2xl p-6 mb-6 ${style.bg} ${style.border}`}>
          <p className="text-sm text-[#475569] mb-1">{result.serviceName}</p>
          <div className="flex items-center gap-2">
            <span className="text-2xl">{style.icon}</span>
            <h1 className={`text-2xl font-bold ${style.text}`}>{style.label}</h1>
          </div>
        </div>

        <div className="bg-white dark:bg-[#111A2E] rounded-2xl shadow-sm border border-[#E2E8F0] dark:border-[#22304A] p-6 space-y-6">
          {result.matchedRules.length > 0 && (
            <section>
              <h2 className="font-semibold text-[#0F172A] dark:text-[#E5EAF3] mb-3 text-sm uppercase tracking-wide flex items-center gap-2">
                <span className="text-[#15803D]">✓</span> Rules Met
              </h2>
              <ul className="space-y-2">
                {result.matchedRules.map((r, i) => (
                  <li key={i} className="text-sm text-[#475569] dark:text-[#9AA8BF] flex items-start gap-2 bg-[#DCFCE7] rounded-lg px-4 py-2.5">
                    <span className="text-[#15803D] mt-0.5 shrink-0">✓</span>{r}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {result.failedRules.length > 0 && (
            <section>
              <h2 className="font-semibold text-[#0F172A] dark:text-[#E5EAF3] mb-3 text-sm uppercase tracking-wide flex items-center gap-2">
                <span className="text-[#B91C1C]">✗</span> Rules Not Met
              </h2>
              <ul className="space-y-2">
                {result.failedRules.map((r, i) => (
                  <li key={i} className="text-sm text-[#475569] dark:text-[#9AA8BF] flex items-start gap-2 bg-[#FEE2E2] rounded-lg px-4 py-2.5">
                    <span className="text-[#B91C1C] mt-0.5 shrink-0">✗</span>{r}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {result.pendingRules.length > 0 && (
            <section>
              <h2 className="font-semibold text-[#0F172A] dark:text-[#E5EAF3] mb-3 text-sm uppercase tracking-wide flex items-center gap-2">
                <span className="text-[#B45309]">?</span> Needs More Information
              </h2>
              <ul className="space-y-2">
                {result.pendingRules.map((r, i) => (
                  <li key={i} className="text-sm text-[#475569] dark:text-[#9AA8BF] flex items-start gap-2 bg-[#FEF3C7] rounded-lg px-4 py-2.5">
                    <span className="text-[#B45309] mt-0.5 shrink-0">?</span>{r}
                  </li>
                ))}
              </ul>
              <Link to="/onboarding"
                className="inline-block mt-3 text-[#1D4ED8] hover:underline text-sm">
                Complete your profile to improve accuracy →
              </Link>
            </section>
          )}

          <p className="text-xs text-[#475569] dark:text-[#9AA8BF] border-t border-[#E2E8F0] dark:border-[#22304A] pt-4">
            {result.disclaimer}
          </p>
        </div>
      </div>
    </div>
  )
}
