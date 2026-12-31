import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { jobsApi, type GovernmentJob } from '../api/jobs'
import SchemeStatusBadge from '../components/SchemeStatusBadge'

function formatDate(iso?: string) {
  if (!iso) return 'Not announced'
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
}

function isClosed(closeDate?: string) {
  return !!closeDate && new Date(closeDate).getTime() < Date.now()
}

export default function JobDetail() {
  const { jobCode } = useParams<{ jobCode: string }>()
  const [job, setJob] = useState<GovernmentJob | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!jobCode) return
    jobsApi.get(jobCode).then(setJob).catch(e => setError(e.message))
  }, [jobCode])

  if (error) return (
    <div className="min-h-full bg-zinc-950 px-6 pt-10">
      <div className="max-w-3xl mx-auto text-center py-20">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto mb-4">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-rose-400">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>
        <p className="text-rose-400 mb-4 font-medium">{error}</p>
        <Link to="/jobs" className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors">← Back to Jobs</Link>
      </div>
    </div>
  )

  if (!job) return (
    <div className="min-h-full bg-zinc-950 px-6 pt-10">
      <div className="max-w-4xl mx-auto animate-pulse space-y-6">
        <div className="h-4 bg-zinc-800 rounded w-24 mb-8" />
        <div className="h-10 bg-zinc-800 rounded w-2/3" />
        <div className="h-4 bg-zinc-800 rounded w-1/3" />
        <div className="flex gap-2 mt-4">
          {[1,2,3].map(i => <div key={i} className="h-6 bg-zinc-800 rounded-lg w-20" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl h-48" />
            <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl h-48" />
          </div>
          <div className="space-y-4">
            <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl h-48" />
          </div>
        </div>
      </div>
    </div>
  )

  const daysLeft = job.applicationCloseDate
    ? Math.ceil((new Date(job.applicationCloseDate).getTime() - Date.now()) / 86400000)
    : null
  const isUrgent = daysLeft !== null && daysLeft >= 0 && daysLeft <= 7
  const scopeLabel = job.state ? job.state : 'Central Government'
  const isExam = job.itemType === 'EXAM' || job.jobType === 'EXAM'
  const closed = isClosed(job.applicationCloseDate)

  return (
    <div className="min-h-full bg-zinc-950 pb-12">

      {/* Back button */}
      <div className="px-6 pt-6 mb-6">
        <Link to="/jobs" className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 transition-colors">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          Back to Jobs
        </Link>
      </div>

      {/* Hero */}
      <div className="relative px-6 mb-8">
        <div className="absolute -top-10 right-1/4 w-72 h-72 bg-sky-600/8 rounded-full blur-3xl pointer-events-none" />
        <div className="relative">
          {/* Org badge */}
          <div className="inline-flex items-center gap-2 mb-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white text-sm font-bold shrink-0 shadow-lg ${
              isExam
                ? 'bg-gradient-to-br from-amber-600 to-orange-600'
                : 'bg-gradient-to-br from-sky-600 to-indigo-600'
            }`}>
              {job.organization.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{job.organization}</p>
              {job.department && <p className="text-xs text-zinc-500">{job.department}</p>}
            </div>
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-black text-white leading-tight mb-3">
            {job.jobTitle}
          </h1>

          {/* Metadata chips */}
          <div className="flex flex-wrap gap-2 mb-4">
            <span className={`text-xs px-2.5 py-1 rounded-lg font-medium flex items-center gap-1.5 ${
              job.state
                ? 'bg-violet-500/15 text-violet-400 border border-violet-500/20'
                : 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/20'
            }`}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
              </svg>
              {scopeLabel}
            </span>
            <span className={`text-xs px-2.5 py-1 rounded-lg font-medium ${
              isExam
                ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20'
                : 'bg-sky-500/15 text-sky-400 border border-sky-500/20'
            }`}>
              {isExam ? 'Competitive Exam' : 'Job Opening'}
            </span>
            {job.category && (
              <span className="text-xs px-2.5 py-1 rounded-lg font-medium bg-zinc-800 text-zinc-400">
                {job.category}
              </span>
            )}
            <span className="text-xs px-2.5 py-1 rounded-lg font-medium bg-zinc-800 text-zinc-500 font-mono">
              {job.jobCode}
            </span>
            {closed
              ? <span className="text-xs px-2.5 py-1 rounded-lg font-medium bg-zinc-800 text-zinc-500">Closed</span>
              : <span className="text-xs px-2.5 py-1 rounded-lg font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">Active</span>
            }
          </div>

          {/* Stat chips row */}
          <div className="flex flex-wrap gap-3 mb-6">
            {job.vacancies != null && (
              <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-xl px-4 py-2.5 text-center">
                <p className="text-xs text-zinc-500 uppercase tracking-wider mb-0.5">Vacancies</p>
                <p className="text-xl font-black text-white">{job.vacancies.toLocaleString('en-IN')}</p>
              </div>
            )}
            {daysLeft !== null && daysLeft >= 0 && (
              <div className={`border rounded-xl px-4 py-2.5 text-center ${
                isUrgent
                  ? 'bg-rose-500/10 border-rose-500/20'
                  : 'bg-zinc-900/60 backdrop-blur-xl border-zinc-800'
              }`}>
                <p className="text-xs text-zinc-500 uppercase tracking-wider mb-0.5">Days Left</p>
                <p className={`text-xl font-black ${isUrgent ? 'text-rose-400' : 'text-white'}`}>{daysLeft}</p>
              </div>
            )}
            {job.salary && (
              <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-xl px-4 py-2.5">
                <p className="text-xs text-zinc-500 uppercase tracking-wider mb-0.5">Salary</p>
                <p className="text-sm font-bold text-white leading-tight max-w-[160px]">{job.salary}</p>
              </div>
            )}
          </div>

          {/* CTA buttons */}
          <div className="flex flex-wrap gap-3">
            {closed ? (
              <div className="px-5 py-2.5 rounded-xl bg-zinc-800 text-zinc-500 text-sm font-semibold">
                Applications Closed
              </div>
            ) : (
              <a href={job.applyUrl || job.officialUrl} target="_blank" rel="noreferrer"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-semibold rounded-xl px-5 py-2.5 text-sm transition-all shadow-lg shadow-sky-500/20">
                Apply Now
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                </svg>
              </a>
            )}
            <a href={job.officialUrl} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold rounded-xl px-5 py-2.5 text-sm transition-all">
              Official Portal
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* Content grid */}
      <div className="px-6 grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left — main content */}
        <div className="lg:col-span-2 space-y-5">

          {/* Application status banner */}
          {job.applicationCloseDate && (
            <div className={`rounded-2xl p-4 flex items-center justify-between gap-3 border ${
              isUrgent
                ? 'bg-rose-500/10 border-rose-500/20'
                : closed
                  ? 'bg-zinc-900/60 border-zinc-800'
                  : 'bg-indigo-500/10 border-indigo-500/20'
            }`}>
              <div>
                <p className={`font-semibold text-sm ${isUrgent ? 'text-rose-300' : closed ? 'text-zinc-400' : 'text-indigo-300'}`}>
                  {closed ? 'Applications Closed' : 'Application Window Open'}
                </p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Last date: {formatDate(job.applicationCloseDate)}
                  {!closed && daysLeft !== null && daysLeft <= 30 ? ` — ${daysLeft} day${daysLeft === 1 ? '' : 's'} remaining` : ''}
                </p>
              </div>
              <SchemeStatusBadge
                applicationOpenDate={job.applicationOpenDate}
                applicationCloseDate={job.applicationCloseDate}
                size="md"
              />
            </div>
          )}

          {/* Qualifications */}
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-500/20 flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-sky-400">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
                </svg>
              </div>
              <h2 className="text-lg font-bold text-white">Required Qualifications</h2>
            </div>
            {job.qualifications && job.qualifications.length > 0 ? (
              <ul className="space-y-2.5">
                {job.qualifications.map((q, i) => (
                  <li key={i} className="flex items-start gap-3 bg-zinc-800/50 rounded-xl px-4 py-3">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-sky-400 mt-0.5 shrink-0">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    <span className="text-sm text-zinc-300">{q}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-zinc-500 text-sm italic bg-zinc-800/40 rounded-xl px-4 py-3">
                Qualification details not available. Check the official portal for eligibility requirements.
              </p>
            )}
          </div>

          {/* Important Dates */}
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/20 flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-amber-400">
                  <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
              </div>
              <h2 className="text-lg font-bold text-white">Important Dates</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { label: 'Application Opens', value: formatDate(job.applicationOpenDate), urgent: false },
                { label: 'Last Date to Apply', value: formatDate(job.applicationCloseDate), urgent: isUrgent },
                { label: 'Exam Date', value: formatDate(job.examDate), urgent: false },
              ].map(d => (
                <div key={d.label} className={`rounded-xl p-3.5 border ${
                  d.urgent
                    ? 'bg-rose-500/10 border-rose-500/20'
                    : 'bg-zinc-800/50 border-zinc-700/50'
                }`}>
                  <p className={`text-xs font-medium uppercase tracking-wider mb-1.5 ${d.urgent ? 'text-rose-400' : 'text-zinc-500'}`}>
                    {d.label}
                  </p>
                  <p className={`font-bold text-sm ${d.urgent ? 'text-rose-300' : 'text-white'}`}>{d.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* AI disclaimer */}
          <p className="text-xs text-zinc-600 px-1">
            AI-generated listing. Always verify vacancy count, salary, eligibility, and deadlines at the{' '}
            <a href={job.officialUrl} target="_blank" rel="noreferrer" className="text-indigo-400 hover:text-indigo-300 transition-colors">
              official portal
            </a>{' '}
            before applying.
          </p>
        </div>

        {/* Right — sidebar */}
        <div className="space-y-4">

          {/* Quick Info card */}
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white mb-4">Quick Info</h3>
            <div className="space-y-3.5">
              {[
                { label: 'Organization', value: job.organization },
                { label: 'Type', value: isExam ? 'Competitive Exam' : 'Job Opening' },
                { label: 'Scope', value: scopeLabel },
                { label: 'Vacancies', value: job.vacancies != null ? job.vacancies.toLocaleString('en-IN') : '—' },
                { label: 'Salary', value: job.salary ?? '—' },
                { label: 'Age Limit', value: job.minAge != null && job.maxAge != null ? `${job.minAge}–${job.maxAge} years` : '—' },
                { label: 'Job Code', value: job.jobCode },
              ].map(row => (
                <div key={row.label} className="flex justify-between items-start gap-3">
                  <span className="text-xs uppercase tracking-wider text-zinc-500 shrink-0">{row.label}</span>
                  <span className="text-sm text-white font-medium text-right">{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Apply card */}
          <div className="bg-gradient-to-br from-sky-600/15 to-indigo-600/15 border border-sky-500/30 rounded-2xl p-5">
            <h3 className="text-base font-bold text-white mb-1">
              {closed ? 'Applications Closed' : 'Interested?'}
            </h3>
            <p className="text-xs text-zinc-400 mb-4">
              {closed
                ? 'The application window has ended. Check for future notifications.'
                : 'Apply through the official portal before the deadline.'}
            </p>
            {!closed && (
              <a href={job.applyUrl || job.officialUrl} target="_blank" rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-semibold rounded-xl px-5 py-2.5 text-sm transition-all shadow-lg shadow-sky-500/20 mb-2">
                Apply Now
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                </svg>
              </a>
            )}
            <a href={job.officialUrl} target="_blank" rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 bg-zinc-800/60 hover:bg-zinc-800 text-zinc-300 font-medium rounded-xl px-5 py-2.5 text-sm transition-all">
              Official Portal
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
