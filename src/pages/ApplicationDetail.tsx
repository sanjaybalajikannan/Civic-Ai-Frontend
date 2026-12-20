import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { applicationsApi, type Application } from '../api/applications'
import { servicesApi, type PublicService } from '../api/services'
import Navbar from '../components/Navbar'

const STATUS_CONFIG: Record<string, { color: string; bg: string; label: string; icon: string }> = {
  DRAFT:        { color: 'text-[#475569]',  bg: 'bg-[#F1F5F9]',  label: 'Draft',        icon: '📝' },
  SUBMITTED:    { color: 'text-[#1D4ED8]',  bg: 'bg-[#DBEAFE]',  label: 'Submitted',    icon: '📤' },
  UNDER_REVIEW: { color: 'text-[#B45309]',  bg: 'bg-[#FEF3C7]',  label: 'Under Review', icon: '🔍' },
  APPROVED:     { color: 'text-[#15803D]',  bg: 'bg-[#DCFCE7]',  label: 'Approved',     icon: '✅' },
  REJECTED:     { color: 'text-[#B91C1C]',  bg: 'bg-[#FEE2E2]',  label: 'Rejected',     icon: '❌' },
}

const TIMELINE_ICONS: Record<string, string> = {
  DRAFT: '📝', SUBMITTED: '📤', UNDER_REVIEW: '🔍', APPROVED: '✅', REJECTED: '❌',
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
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220]">
      <Navbar />
      <div className="max-w-2xl mx-auto p-8 text-center">
        <p className="text-[#B91C1C] mb-4">{error}</p>
        <Link to="/applications" className="text-[#1D4ED8] hover:underline text-sm">← Back to applications</Link>
      </div>
    </div>
  )

  if (!app) return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220]">
      <Navbar />
      <div className="max-w-2xl mx-auto p-8 text-[#475569]">Loading…</div>
    </div>
  )

  const status = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.DRAFT

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220]">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-4">
        <Link to="/applications" className="text-[#1D4ED8] hover:underline text-sm mb-5 inline-flex items-center gap-1">
          ← My applications
        </Link>

        <div className="bg-white dark:bg-[#111A2E] rounded-2xl border border-[#E2E8F0] dark:border-[#22304A] shadow-sm overflow-hidden mb-4">
          <div className="bg-gradient-to-r from-[#1E3A8A] to-[#1D4ED8] text-white p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-blue-200 mb-1">Application #{app.id.slice(-8).toUpperCase()}</p>
                <h1 className="text-xl font-bold">{app.serviceName}</h1>
                {service && <p className="text-blue-200 text-sm mt-1">{service.authority}</p>}
              </div>
              <span className={`text-sm px-3 py-1.5 rounded-full font-medium flex items-center gap-1 ${status.bg} ${status.color} shrink-0`}>
                <span>{status.icon}</span>
                <span>{status.label}</span>
              </span>
            </div>
          </div>

          {app.status === 'DRAFT' && (
            <div className="bg-[#FEF3C7] border-t border-[#FDE68A] px-6 py-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-[#B45309] text-sm">Complete your application</p>
                <p className="text-xs text-[#B45309] opacity-80 mt-0.5">Review the required documents below, then submit</p>
              </div>
              <button onClick={submitApplication} disabled={submitting}
                className="bg-[#0F766E] text-white px-5 py-2 rounded-xl hover:bg-teal-700 disabled:opacity-50 text-sm font-medium transition-colors shrink-0">
                {submitting ? 'Submitting…' : 'Submit Application'}
              </button>
            </div>
          )}

          {app.status === 'APPROVED' && (
            <div className="bg-[#DCFCE7] border-t border-[#86EFAC] px-6 py-3 text-[#15803D] text-sm font-medium">
              🎉 Congratulations! Your application has been approved.
            </div>
          )}

          {app.status === 'REJECTED' && (
            <div className="bg-[#FEE2E2] border-t border-[#FCA5A5] px-6 py-3 text-[#B91C1C] text-sm">
              Your application was not approved.{' '}
              <Link to="/ai" className="underline font-medium">Ask AI for alternatives →</Link>
            </div>
          )}
        </div>

        {service?.requiredDocuments && service.requiredDocuments.length > 0 && (
          <div className="bg-white dark:bg-[#111A2E] rounded-2xl border border-[#E2E8F0] dark:border-[#22304A] shadow-sm p-6 mb-4">
            <h2 className="font-semibold text-[#0F172A] dark:text-[#E5EAF3] mb-1 flex items-center gap-2">
              <span>📄</span> Required Documents
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#9AA8BF] mb-4">
              Have these documents ready before submitting your application:
            </p>
            <div className="space-y-2">
              {service.requiredDocuments.map((doc, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-[#DBEAFE] rounded-lg">
                  <div className="w-5 h-5 border-2 border-[#1D4ED8] rounded flex items-center justify-center shrink-0">
                    <span className="text-[#1D4ED8] text-xs font-bold">✓</span>
                  </div>
                  <span className="text-sm text-[#0F172A] dark:text-[#E5EAF3] flex-1">{doc}</span>
                  <span className="text-xs text-[#1D4ED8] font-medium bg-white px-2 py-0.5 rounded-full border border-[#BFDBFE]">Required</span>
                </div>
              ))}
            </div>
            {app.status === 'DRAFT' && (
              <div className="mt-4 p-3 bg-[#FEF3C7] border border-[#FDE68A] rounded-lg">
                <p className="text-xs text-[#B45309]">
                  <strong>Tip:</strong> Upload your documents once in your profile — they'll be reusable for all future applications.
                </p>
              </div>
            )}
          </div>
        )}

        {service?.eligibilityRules && service.eligibilityRules.length > 0 && (
          <div className="bg-white dark:bg-[#111A2E] rounded-2xl border border-[#E2E8F0] dark:border-[#22304A] shadow-sm p-6 mb-4">
            <h2 className="font-semibold text-[#0F172A] dark:text-[#E5EAF3] mb-4 flex items-center gap-2">
              <span>✅</span> Eligibility Criteria
            </h2>
            <div className="space-y-2">
              {service.eligibilityRules.map((rule, i) => (
                <div key={i} className="flex items-start gap-3 bg-[#DCFCE7] rounded-lg px-4 py-2.5">
                  <span className="text-[#15803D] mt-0.5 shrink-0">✓</span>
                  <span className="text-sm text-[#475569] dark:text-[#9AA8BF]">{rule.description}</span>
                </div>
              ))}
            </div>
            <Link to={`/eligibility/${app.serviceCode}`}
              className="mt-4 inline-flex items-center gap-1 text-sm text-[#1D4ED8] hover:underline">
              Check my eligibility again →
            </Link>
          </div>
        )}

        {service?.benefits && (
          <div className="bg-white dark:bg-[#111A2E] rounded-2xl border border-[#E2E8F0] dark:border-[#22304A] shadow-sm p-6 mb-4">
            <h2 className="font-semibold text-[#0F172A] dark:text-[#E5EAF3] mb-3 flex items-center gap-2">
              <span>💰</span> Benefits
            </h2>
            <div className="bg-[#DCFCE7] border border-[#86EFAC] rounded-xl p-4">
              <p className="text-sm text-[#475569]">{service.benefits}</p>
              {service.maxBenefitAmount && (
                <p className="text-[#15803D] font-semibold mt-2 text-sm">
                  Maximum benefit: ₹{service.maxBenefitAmount.toLocaleString('en-IN')}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="bg-white dark:bg-[#111A2E] rounded-2xl border border-[#E2E8F0] dark:border-[#22304A] shadow-sm p-6">
          <h2 className="font-semibold text-[#0F172A] dark:text-[#E5EAF3] mb-5 flex items-center gap-2">
            <span>📅</span> Application Timeline
          </h2>
          <div className="relative">
            {app.timeline.map((event, i) => (
              <div key={i} className="flex gap-4 pb-6 last:pb-0 relative">
                {i < app.timeline.length - 1 && (
                  <div className="absolute left-4 top-8 bottom-0 w-0.5 bg-[#E2E8F0]" />
                )}
                <div className="w-8 h-8 rounded-full bg-[#1D4ED8] flex items-center justify-center text-sm shrink-0 z-10">
                  {TIMELINE_ICONS[event.status] ?? '•'}
                </div>
                <div className="flex-1 pt-1">
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-[#E5EAF3]">
                    {event.status.replace(/_/g, ' ')}
                  </p>
                  {event.note && (
                    <p className="text-xs text-[#475569] dark:text-[#9AA8BF] mt-0.5">{event.note}</p>
                  )}
                  <p className="text-xs text-[#475569] dark:text-[#9AA8BF] mt-1">
                    {new Date(event.timestamp).toLocaleString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric',
                      hour: '2-digit', minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
