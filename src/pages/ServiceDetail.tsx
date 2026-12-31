import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { servicesApi, type PublicService } from '../api/services'
import SchemeStatusBadge, { computeStatus } from '../components/SchemeStatusBadge'

function isClosed(closeDate?: string) {
  return !!closeDate && new Date(closeDate).getTime() < Date.now()
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-zinc-800 last:border-0">
      <span className="text-xs uppercase tracking-[0.12em] text-zinc-500 font-semibold shrink-0">{label}</span>
      <span className="text-sm text-zinc-200 font-medium text-right">{value}</span>
    </div>
  )
}

function SectionCard({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-zinc-800">
        <div className="w-8 h-8 rounded-xl bg-zinc-800 flex items-center justify-center text-zinc-400">
          {icon}
        </div>
        <h2 className="text-sm font-bold text-white">{title}</h2>
      </div>
      <div className="p-6">{children}</div>
    </div>
  )
}

export default function ServiceDetail() {
  const { serviceCode } = useParams<{ serviceCode: string }>()
  const navigate = useNavigate()
  const [service, setService] = useState<PublicService | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!serviceCode) return
    servicesApi.get(serviceCode).then(setService).catch(e => setError(e.message))
  }, [serviceCode])

  if (error) return (
    <div className="min-h-full bg-zinc-950 flex flex-col items-center justify-center gap-4 py-20">
      <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#f43f5e" strokeWidth="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      </div>
      <p className="text-rose-400 text-sm">{error}</p>
      <Link to="/services" className="text-indigo-400 hover:text-indigo-300 text-sm transition-colors">← Back to Schemes</Link>
    </div>
  )

  if (!service) return (
    <div className="min-h-full bg-zinc-950 p-6">
      <div className="animate-pulse space-y-5 max-w-4xl">
        <div className="h-5 bg-zinc-800 rounded-lg w-32 mb-8" />
        <div className="h-10 bg-zinc-800 rounded-xl w-3/4" />
        <div className="h-5 bg-zinc-800/60 rounded-lg w-1/2" />
        <div className="flex gap-2 mt-4">
          {[1,2,3].map(i => <div key={i} className="h-7 w-24 bg-zinc-800 rounded-lg" />)}
        </div>
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {[1,2,3].map(i => <div key={i} className="h-40 bg-zinc-800/60 rounded-2xl" />)}
          </div>
          <div className="space-y-4">
            {[1,2].map(i => <div key={i} className="h-40 bg-zinc-800/60 rounded-2xl" />)}
          </div>
        </div>
      </div>
    </div>
  )

  const status = computeStatus(service.schemeType, service.applicationOpenDate, service.applicationCloseDate)
  const fmt = (iso?: string) => iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'
  const hasWindow = service.applicationOpenDate || service.applicationCloseDate
  const scopeLabel = service.state ? `${service.state} Scheme` : 'Central Government'
  const closed = isClosed(service.applicationCloseDate)

  const statusBg: Record<string, string> = {
    CLOSING_SOON: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
    CLOSED: 'bg-rose-500/10 border-rose-500/20 text-rose-400',
    UPCOMING: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400',
    OPEN: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
  }

  return (
    <div className="min-h-full bg-zinc-950">

      {/* Back */}
      <div className="px-6 pt-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 transition-colors mb-6"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          Back to Schemes
        </button>
      </div>

      {/* Hero */}
      <div className="relative px-6 pb-8">
        <div className="absolute -top-10 right-0 w-72 h-72 bg-indigo-600/8 rounded-full blur-3xl pointer-events-none" />
        <div className="relative">
          <h1 className="text-3xl md:text-4xl font-black text-white leading-tight">{service.serviceName}</h1>
          {service.authority && (
            <p className="text-sm text-zinc-500 mt-2">{service.authority}</p>
          )}
          <div className="flex flex-wrap gap-2 mt-4">
            <span className={`text-xs px-2.5 py-1 rounded-lg font-medium ${service.state ? 'bg-violet-500/15 text-violet-400 border border-violet-500/20' : 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/20'}`}>
              {scopeLabel}
            </span>
            {service.schemeType && (
              <span className="text-xs px-2.5 py-1 rounded-lg font-medium bg-zinc-800 text-zinc-400 border border-zinc-700">
                {service.schemeType}
              </span>
            )}
            <span className="text-xs px-2.5 py-1 rounded-lg font-mono bg-zinc-900 text-zinc-500 border border-zinc-800">
              {service.serviceCode}
            </span>
            <SchemeStatusBadge
              schemeType={service.schemeType}
              applicationOpenDate={service.applicationOpenDate}
              applicationCloseDate={service.applicationCloseDate}
              size="md"
            />
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-3 mt-6">
            <Link
              to={`/eligibility/${service.serviceCode}`}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold rounded-xl px-5 py-2.5 text-sm transition-all shadow-lg shadow-indigo-500/20"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              Check My Eligibility
            </Link>
            {closed ? (
              <div className="inline-flex items-center gap-2 bg-zinc-800 text-zinc-500 px-5 py-2.5 rounded-xl text-sm font-medium border border-zinc-700">
                Applications Closed
              </div>
            ) : (
              <a
                href={service.applyUrl || service.applicationUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold rounded-xl px-5 py-2.5 text-sm transition-all border border-zinc-700"
              >
                Apply Now
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Application window banner */}
      {hasWindow && (
        <div className="px-6 mb-6">
          <div className={`flex flex-wrap items-center gap-4 text-sm px-5 py-3 rounded-xl border ${statusBg[status] ?? statusBg.OPEN}`}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            <span className="font-semibold">Application Window</span>
            {service.applicationOpenDate && <span>Opens: <strong>{fmt(service.applicationOpenDate)}</strong></span>}
            {service.applicationCloseDate && <span>Deadline: <strong>{fmt(service.applicationCloseDate)}</strong></span>}
            {status === 'CLOSING_SOON' && <span className="font-bold">Closing soon — apply now!</span>}
          </div>
        </div>
      )}

      {/* Content grid */}
      <div className="px-6 pb-10 grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left column */}
        <div className="lg:col-span-2 space-y-5">

          {/* About */}
          <SectionCard
            icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="8"/><line x1="12" y1="12" x2="12" y2="16"/></svg>}
            title="About this Scheme"
          >
            <p className="text-zinc-400 text-sm leading-relaxed">
              {service.description || 'No description available. Visit the official portal for details.'}
            </p>
          </SectionCard>

          {/* Benefits */}
          <SectionCard
            icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>}
            title="Benefits"
          >
            {service.benefits ? (
              <div className="space-y-2">
                {service.benefits.split('\n').filter(Boolean).map((line, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-emerald-500/15 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                    </div>
                    <p className="text-zinc-400 text-sm leading-relaxed">{line}</p>
                  </div>
                ))}
                {service.maxBenefitAmount && (
                  <div className="mt-4 inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-semibold px-4 py-2 rounded-xl">
                    Max benefit: ₹{service.maxBenefitAmount.toLocaleString('en-IN')}
                  </div>
                )}
              </div>
            ) : (
              <div>
                {service.maxBenefitAmount && (
                  <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-semibold px-4 py-2 rounded-xl mb-4">
                    Max benefit: ₹{service.maxBenefitAmount.toLocaleString('en-IN')}
                  </div>
                )}
                <p className="text-zinc-500 text-sm italic">Contact the scheme authority for detailed benefit information.</p>
              </div>
            )}
          </SectionCard>

          {/* Eligibility */}
          <SectionCard
            icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="23 11 17 11"/></svg>}
            title="Who Can Apply"
          >
            {(service.eligibilityRules?.length ?? 0) > 0 ? (
              <ul className="space-y-2.5">
                {service.eligibilityRules!.map((r, i) => (
                  <li key={i} className="flex items-start gap-3 bg-indigo-500/[0.07] border border-indigo-500/15 rounded-xl px-4 py-3">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="3" className="mt-0.5 shrink-0"><polyline points="20 6 9 17 4 12"/></svg>
                    <span className="text-sm text-zinc-400">{r.description || `${r.field} ${r.operator} ${r.value}`}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-zinc-500 text-sm italic">Eligibility details not available. Check the official portal for criteria.</p>
            )}
          </SectionCard>

          {/* Documents */}
          <SectionCard
            icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>}
            title="Required Documents"
          >
            {(service.requiredDocuments?.length ?? 0) > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {service.requiredDocuments!.map((d, i) => (
                  <div key={i} className="flex items-center gap-2.5 bg-zinc-800/60 border border-zinc-700 rounded-xl px-3 py-2.5">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                    <span className="text-sm text-zinc-300">{d}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-zinc-500 text-sm italic">Document list not available. Contact the authority or visit the official portal.</p>
            )}
          </SectionCard>

          {/* Key Dates */}
          {hasWindow && (
            <SectionCard
              icon={<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>}
              title="Key Dates"
            >
              <div className="grid grid-cols-2 gap-3">
                {service.applicationOpenDate && (
                  <div className="bg-indigo-500/[0.07] border border-indigo-500/15 rounded-xl p-4 text-center">
                    <p className="text-xs text-indigo-400 font-semibold uppercase tracking-wider mb-1">Opens</p>
                    <p className="font-bold text-white text-sm">{fmt(service.applicationOpenDate)}</p>
                  </div>
                )}
                {service.applicationCloseDate && (
                  <div className={`rounded-xl p-4 text-center border ${
                    status === 'CLOSING_SOON' ? 'bg-amber-500/[0.07] border-amber-500/20' :
                    status === 'CLOSED' ? 'bg-rose-500/[0.07] border-rose-500/20' :
                    'bg-indigo-500/[0.07] border-indigo-500/15'
                  }`}>
                    <p className={`text-xs font-semibold uppercase tracking-wider mb-1 ${
                      status === 'CLOSING_SOON' ? 'text-amber-400' :
                      status === 'CLOSED' ? 'text-rose-400' :
                      'text-indigo-400'
                    }`}>Deadline</p>
                    <p className="font-bold text-white text-sm">{fmt(service.applicationCloseDate)}</p>
                  </div>
                )}
              </div>
            </SectionCard>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-5">

          {/* Quick info card */}
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-5">
            <h2 className="text-sm font-bold text-white mb-4">Quick Info</h2>
            {service.authority && <InfoRow label="Authority" value={service.authority} />}
            {service.schemeType && <InfoRow label="Type" value={service.schemeType} />}
            <InfoRow label="Scope" value={service.state ? service.state : 'Central'} />
            <InfoRow label="Code" value={service.serviceCode} />
            {service.category && <InfoRow label="Category" value={service.category.replace('_', ' ')} />}
          </div>

          {/* Apply card */}
          <div className="bg-gradient-to-br from-indigo-600/20 to-violet-600/20 border border-indigo-500/30 rounded-2xl p-5">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center mb-4">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </div>
            <h3 className="text-white font-bold text-sm mb-1">Ready to apply?</h3>
            <p className="text-zinc-400 text-xs mb-5 leading-relaxed">Check your eligibility first, then apply through the official portal.</p>
            <Link
              to={`/eligibility/${service.serviceCode}`}
              className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold rounded-xl px-4 py-2.5 text-sm transition-all shadow-lg shadow-indigo-500/20 mb-3"
            >
              Check Eligibility
            </Link>
            {service.applicationUrl && (
              <a
                href={service.applicationUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 w-full bg-zinc-800/80 hover:bg-zinc-800 text-zinc-300 font-medium rounded-xl px-4 py-2.5 text-sm transition-all border border-zinc-700"
              >
                Official Portal
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
              </a>
            )}
          </div>

          {/* Disclaimer */}
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-4">
            <p className="text-xs text-zinc-500 leading-relaxed">
              AI-aggregated data. Always verify eligibility, deadlines, and required documents at the official portal before applying.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
