import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { jobsApi, type GovernmentJob } from '../api/jobs'
import Navbar from '../components/Navbar'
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
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
      <Navbar />
      <div className="max-w-3xl mx-auto p-8 text-center">
        <p className="text-red-600 dark:text-red-400 mb-3">{error}</p>
        <Link to="/jobs" className="text-indigo-600 dark:text-indigo-400 hover:underline text-sm">← Back to jobs</Link>
      </div>
    </div>
  )
  if (!job) return (
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
      <Navbar />
      <div className="max-w-3xl mx-auto p-8 text-zinc-500">Loading…</div>
    </div>
  )

  const daysLeft = job.applicationCloseDate
    ? Math.ceil((new Date(job.applicationCloseDate).getTime() - Date.now()) / 86400000)
    : null
  const isUrgent = daysLeft !== null && daysLeft >= 0 && daysLeft <= 7
  const orgAbbr = job.organization.slice(0, 2).toUpperCase()

  return (
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
      <Navbar />

      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-violet-900 to-indigo-900 text-white px-4 py-10">
        <div className="dot-grid absolute inset-0 opacity-20" />
        <div className="absolute -top-16 -right-16 w-80 h-80 bg-indigo-500/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-violet-500/15 rounded-full blur-3xl" />
        <div className="max-w-3xl mx-auto relative">
          <Link to="/jobs" className="inline-flex items-center gap-1 text-indigo-300 hover:text-white text-sm mb-5 transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
            Back to jobs
          </Link>
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white font-bold text-lg shrink-0 shadow-lg">
              {orgAbbr}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {job.category && (
                  <span className="text-xs bg-white/15 border border-white/20 px-2.5 py-0.5 rounded-full text-indigo-200">{job.category}</span>
                )}
                {job.jobType && (
                  <span className="text-xs bg-white/15 border border-white/20 px-2.5 py-0.5 rounded-full text-indigo-200">{job.jobType}</span>
                )}
                <SchemeStatusBadge
                  applicationOpenDate={job.applicationOpenDate}
                  applicationCloseDate={job.applicationCloseDate}
                  size="md"
                />
              </div>
              <h1 className="text-xl font-bold leading-tight">{job.jobTitle}</h1>
              <p className="text-indigo-200/80 text-sm mt-1">{job.organization}{job.department ? ` · ${job.department}` : ''}</p>
            </div>
          </div>

          {/* Stat chips */}
          <div className="flex gap-3 mt-5 flex-wrap">
            {job.vacancies != null && (
              <div className="bg-white/15 border border-white/20 backdrop-blur-sm rounded-xl px-4 py-2 text-center">
                <p className="text-xs text-indigo-200">Vacancies</p>
                <p className="text-lg font-bold">{job.vacancies.toLocaleString('en-IN')}</p>
              </div>
            )}
            {daysLeft !== null && daysLeft >= 0 && (
              <div className={`border backdrop-blur-sm rounded-xl px-4 py-2 text-center ${isUrgent ? 'bg-red-500/20 border-red-400/30' : 'bg-white/15 border-white/20'}`}>
                <p className="text-xs text-indigo-200">Days Left</p>
                <p className={`text-lg font-bold ${isUrgent ? 'text-red-300' : ''}`}>{daysLeft}</p>
              </div>
            )}
            {job.salary && (
              <div className="bg-white/15 border border-white/20 backdrop-blur-sm rounded-xl px-4 py-2 text-center">
                <p className="text-xs text-indigo-200">Salary</p>
                <p className="text-sm font-bold leading-tight max-w-[120px]">{job.salary}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">

        {/* Key info tiles */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Vacancies',  value: job.vacancies != null ? job.vacancies.toLocaleString('en-IN') : '—',
              icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg> },
            { label: 'Age Limit',  value: job.minAge != null && job.maxAge != null ? `${job.minAge}–${job.maxAge} yrs` : '—',
              icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
            { label: 'Job Type',   value: job.jobType ?? '—',
              icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg> },
            { label: 'Salary',     value: job.salary ?? '—',
              icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg> },
          ].map(stat => (
            <div key={stat.label} className="glass rounded-2xl p-3 text-center">
              <div className="flex justify-center mb-1.5">{stat.icon}</div>
              <div className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 leading-tight">{stat.value}</div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Main card */}
        <div className="glass rounded-2xl p-6 space-y-6">

          {/* Application status banner */}
          {job.applicationCloseDate && (
            <div className={`rounded-xl p-4 flex items-center justify-between gap-3 ${
              isUrgent
                ? 'bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800'
                : 'bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30'
            }`}>
              <div>
                <p className={`font-semibold text-sm ${isUrgent ? 'text-red-700 dark:text-red-400' : 'text-zinc-900 dark:text-zinc-100'}`}>
                  {isClosed(job.applicationCloseDate) ? 'Applications Closed' : 'Application Status'}
                </p>
                {daysLeft !== null && daysLeft >= 0 && (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Last date: {formatDate(job.applicationCloseDate)}
                    {daysLeft <= 30 ? ` (${daysLeft} day${daysLeft === 1 ? '' : 's'} remaining)` : ''}
                  </p>
                )}
              </div>
              <SchemeStatusBadge
                applicationOpenDate={job.applicationOpenDate}
                applicationCloseDate={job.applicationCloseDate}
                size="md"
              />
            </div>
          )}

          {/* Qualifications */}
          {job.qualifications && job.qualifications.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2.5"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                </div>
                <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Required Qualifications</h2>
              </div>
              <ul className="space-y-2">
                {job.qualifications.map((q, i) => (
                  <li key={i} className="flex items-start gap-3 bg-indigo-50/60 dark:bg-indigo-950/20 rounded-xl px-4 py-2.5">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2.5" className="mt-0.5 shrink-0"><polyline points="20 6 9 17 4 12"/></svg>
                    <span className="text-sm text-zinc-600 dark:text-zinc-400">{q}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Important Dates */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 rounded-lg bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2.5"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              </div>
              <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Important Dates</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { label: 'Application Opens', value: formatDate(job.applicationOpenDate), urgent: false },
                { label: 'Last Date to Apply', value: formatDate(job.applicationCloseDate), urgent: isUrgent },
                { label: 'Exam Date', value: formatDate((job as any).examDate), urgent: false },
              ].map(d => (
                <div key={d.label} className={`rounded-xl p-3 border ${
                  d.urgent
                    ? 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800'
                    : 'bg-indigo-50/60 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-900/30'
                }`}>
                  <p className={`text-xs font-medium mb-1 ${d.urgent ? 'text-red-600 dark:text-red-400' : 'text-indigo-600 dark:text-indigo-400'}`}>{d.label}</p>
                  <p className={`font-semibold text-sm ${d.urgent ? 'text-red-700 dark:text-red-300' : 'text-zinc-900 dark:text-zinc-100'}`}>{d.value}</p>
                </div>
              ))}
            </div>
          </section>

          {/* CTAs */}
          <div className="flex gap-3 pt-2 flex-wrap">
            {isClosed(job.applicationCloseDate) ? (
              <div className="flex-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 px-5 py-3 rounded-xl font-medium text-sm text-center border border-zinc-200 dark:border-zinc-700">
                Applications Closed
              </div>
            ) : (
              <a href={job.applyUrl || job.officialUrl} target="_blank" rel="noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-5 py-3 rounded-xl font-semibold text-sm transition-all">
                Apply Now
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
              </a>
            )}
            <a href={job.officialUrl} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 px-5 py-3 rounded-xl font-semibold text-sm transition-all hover:border-indigo-300">
              Official Portal
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </a>
          </div>

          <p className="text-xs text-zinc-500 dark:text-zinc-400 border-t border-zinc-200 dark:border-zinc-800 pt-4">
            AI-generated listing. Always verify all details — vacancy count, salary, eligibility, and deadlines — at the official portal before applying.{' '}
            <a href={job.officialUrl} target="_blank" rel="noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline">
              {job.officialUrl}
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
