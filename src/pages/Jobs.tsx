import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { jobsApi, type GovernmentJob, type JobPage } from '../api/jobs'
import Navbar from '../components/Navbar'
import SchemeStatusBadge from '../components/SchemeStatusBadge'

const CATEGORIES = [
  { value: '', label: 'All', color: 'from-indigo-600 to-violet-600' },
  { value: 'CENTRAL', label: 'Central', color: 'from-indigo-600 to-blue-600' },
  { value: 'STATE', label: 'State', color: 'from-cyan-600 to-teal-600' },
  { value: 'BANKING', label: 'Banking', color: 'from-emerald-600 to-green-600' },
  { value: 'DEFENCE', label: 'Defence', color: 'from-slate-600 to-zinc-600' },
  { value: 'RAILWAYS', label: 'Railways', color: 'from-orange-600 to-amber-600' },
]

const CAT_ICON: Record<string, JSX.Element> = {
  CENTRAL: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>,
  STATE: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 9h6M9 12h6M9 15h4"/></svg>,
  BANKING: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>,
  DEFENCE: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  RAILWAYS: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="3" width="16" height="16" rx="2"/><path d="M4 11h16M12 3v8M8 19l-2 3M16 19l2 3M8 15h.01M16 15h.01"/></svg>,
}

const ITEM_TYPES = [
  { value: '', label: 'All' },
  { value: 'JOB', label: 'Jobs' },
  { value: 'EXAM', label: 'Exams' },
]

const JOB_TYPE_STYLE: Record<string, string> = {
  EXAM:    'bg-violet-100 dark:bg-violet-950/50 text-violet-700 dark:text-violet-400',
  DIRECT:  'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400',
  WALK_IN: 'bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400',
}

function isClosed(closeDate?: string) {
  if (!closeDate) return false
  return new Date(closeDate).getTime() < Date.now()
}

function sortWithClosedLast(jobs: GovernmentJob[]): GovernmentJob[] {
  return [...jobs].sort((a, b) => {
    const aClosed = isClosed(a.applicationCloseDate)
    const bClosed = isClosed(b.applicationCloseDate)
    if (aClosed !== bClosed) return aClosed ? 1 : -1
    return 0
  })
}

function getInitials(name: string) {
  return name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase()
}

export default function Jobs() {
  const [data, setData] = useState<JobPage | null>(null)
  const [category, setCategory] = useState('')
  const [itemType, setItemType] = useState('')
  const [q, setQ] = useState('')
  const [inputValue, setInputValue] = useState('')
  const [currentPage, setCurrentPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setLoading(true)
    setError('')
    jobsApi.list({ category: category || undefined, q: q || undefined, itemType: itemType || undefined, page: currentPage, size: 15 })
      .then(d => { setData(d); setLastUpdated(new Date()) })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [category, q, itemType, currentPage])

  function changeFilter() { setCurrentPage(0) }

  function handleSearch(value: string) {
    setInputValue(value)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setQ(value)
      setCurrentPage(0)
    }, 400)
  }

  const jobs = data ? sortWithClosedLast(data.content) : []

  return (
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
      <Navbar />

      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-violet-900 to-indigo-900 text-white py-10 px-4">
        <div className="dot-grid absolute inset-0 opacity-30" />
        <div className="absolute top-0 right-0 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="max-w-5xl mx-auto relative">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                <span className="text-xs text-indigo-200">Updated by AI every 5 minutes</span>
              </div>
              <h1 className="text-2xl font-bold mb-1">Government Jobs &amp; Exams</h1>
              <p className="text-indigo-200 text-sm">Central &amp; State government notifications — UPSC, SSC, RRB, IBPS and more</p>
            </div>
            {data && (
              <div className="hidden md:block text-right">
                <div className="bg-white/10 border border-white/15 rounded-2xl px-4 py-3 backdrop-blur-sm text-center">
                  <div className="text-2xl font-bold">{data.totalElements}</div>
                  <div className="text-xs text-indigo-300">Active Listings</div>
                </div>
                {lastUpdated && (
                  <p className="text-xs text-indigo-400 mt-2">
                    Refreshed: {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-5">
        {/* Type filter */}
        <div className="flex gap-2 mb-4">
          {ITEM_TYPES.map(t => (
            <button key={t.value} onClick={() => { setItemType(t.value); changeFilter() }}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                itemType === t.value
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-brand'
                  : 'bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm border border-indigo-100 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-indigo-400'
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Category filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
          {CATEGORIES.map(c => (
            <button key={c.value} onClick={() => { setCategory(c.value); changeFilter() }}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                category === c.value
                  ? `bg-gradient-to-r ${c.color} text-white shadow-sm`
                  : 'bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm border border-indigo-100 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-indigo-400'
              }`}>
              {CAT_ICON[c.value] ?? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/></svg>}
              {c.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          </div>
          <input type="text" placeholder="Search by title, organization, state…"
            value={inputValue} onChange={e => handleSearch(e.target.value)}
            className="w-full bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm border border-indigo-100 dark:border-zinc-700 rounded-2xl pl-10 pr-4 py-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm transition-all" />
        </div>

        {loading && (
          <div className="space-y-3">
            {[1,2,3,4].map(i => (
              <div key={i} className="bg-white/60 dark:bg-zinc-900/60 rounded-2xl h-28 animate-pulse border border-indigo-50 dark:border-zinc-800" />
            ))}
          </div>
        )}

        {error && (
          <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 text-amber-700 dark:text-amber-400 text-sm flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            {error}. The AI job feed refreshes every 5 minutes — try again shortly.
          </div>
        )}

        <div className="space-y-3">
          {jobs.map(job => {
            const closed = isClosed(job.applicationCloseDate)
            const daysLeft = job.applicationCloseDate
              ? Math.ceil((new Date(job.applicationCloseDate).getTime() - Date.now()) / 86400000)
              : null
            const catConfig = CATEGORIES.find(c => c.value === job.category)

            return (
              <Link key={job.jobCode} to={`/jobs/${job.jobCode}`}
                className={`group flex gap-4 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-2xl border p-5 transition-all duration-300 ${
                  closed
                    ? 'border-zinc-200 dark:border-zinc-800 opacity-60'
                    : 'border-white/60 dark:border-white/10 hover:border-indigo-200 dark:hover:border-indigo-800/50 hover:shadow-card hover:-translate-y-0.5'
                }`}>
                {/* Org avatar */}
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${catConfig?.color ?? 'from-indigo-500 to-violet-500'} flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-sm`}>
                  {getInitials(job.organization || 'GO')}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-gradient transition-colors text-sm leading-tight">
                          {job.jobTitle}
                        </h2>
                        {job.jobType && (
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${JOB_TYPE_STYLE[job.jobType] ?? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'}`}>
                            {job.jobType}
                          </span>
                        )}
                        {closed && (
                          <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-500">
                            Closed
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">{job.organization}</p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{job.department}{job.state ? ` · ${job.state}` : ''}</p>
                      {job.qualifications?.length > 0 && (
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 flex items-center gap-1 line-clamp-1">
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/></svg>
                          {job.qualifications[0]}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-3 mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                        {job.vacancies != null && (
                          <span className="flex items-center gap-1">
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                            {job.vacancies.toLocaleString('en-IN')} vacancies
                          </span>
                        )}
                        {job.salary && (
                          <span className="flex items-center gap-1">
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>
                            {job.salary}
                          </span>
                        )}
                        {job.minAge != null && job.maxAge != null && (
                          <span className="flex items-center gap-1">
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                            Age {job.minAge}–{job.maxAge} yrs
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <SchemeStatusBadge
                        applicationOpenDate={job.applicationOpenDate}
                        applicationCloseDate={job.applicationCloseDate}
                      />
                      {!closed && daysLeft !== null && daysLeft >= 0 && daysLeft <= 7 && (
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          daysLeft === 0 ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white' : 'bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400'
                        }`}>
                          {daysLeft === 0 ? 'Today!' : `${daysLeft}d left`}
                        </span>
                      )}
                      {!closed && job.applicationCloseDate && (daysLeft === null || daysLeft > 7) && (
                        <span className="text-xs text-zinc-400">
                          {new Date(job.applicationCloseDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        {data && data.totalElements === 0 && !loading && (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-indigo-100 dark:bg-indigo-950/50 flex items-center justify-center mx-auto mb-4">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#6366F1" strokeWidth="1.5"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg>
            </div>
            <h3 className="font-semibold text-zinc-700 dark:text-zinc-300 mb-1">No jobs found</h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm">The AI feed refreshes every 5 minutes. Check back soon.</p>
          </div>
        )}

        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-8">
            <button onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
              disabled={currentPage === 0 || loading}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-indigo-100 dark:border-zinc-700 bg-white/80 dark:bg-zinc-900/80 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:border-indigo-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M15 18l-6-6 6-6"/></svg>
              Prev
            </button>
            <span className="text-xs text-zinc-500 dark:text-zinc-400 bg-white/80 dark:bg-zinc-900/80 border border-indigo-100 dark:border-zinc-700 rounded-xl px-4 py-2">
              {currentPage + 1} / {data.totalPages}
            </span>
            <button onClick={() => setCurrentPage(p => Math.min(data.totalPages - 1, p + 1))}
              disabled={currentPage >= data.totalPages - 1 || loading}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-indigo-100 dark:border-zinc-700 bg-white/80 dark:bg-zinc-900/80 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:border-indigo-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
              Next
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 18l6-6-6-6"/></svg>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
