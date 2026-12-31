import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { jobsApi, type GovernmentJob, type JobPage } from '../api/jobs'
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

  const jobs = data ? data.content : []

  return (
    <div className="min-h-full bg-zinc-950">

      {/* Hero */}
      <div className="relative overflow-hidden px-6 pt-10 pb-8">
        <div className="absolute -top-10 left-1/3 w-80 h-80 bg-sky-600/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-20 right-1/4 w-56 h-56 bg-indigo-600/8 rounded-full blur-3xl pointer-events-none" />
        <div className="relative">
          <p className="text-xs uppercase tracking-[0.2em] text-indigo-400 font-semibold mb-2">Jobs &amp; Exams</p>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent">
            Government Opportunities
          </h1>
          <p className="text-zinc-500 text-base mt-2">
            Find central and state government jobs &amp; competitive exams
            {data && <span className="ml-2 text-zinc-600">— {data.totalElements.toLocaleString('en-IN')} listings</span>}
          </p>
          {lastUpdated && (
            <p className="text-xs text-zinc-600 mt-1 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
              Refreshed {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </p>
          )}
        </div>
      </div>

      {/* Filters + Search */}
      <div className="px-6 mb-6 space-y-3">
        {/* Search */}
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
            </svg>
          </div>
          <input
            type="text"
            placeholder="Search by title, organization, state…"
            value={inputValue}
            onChange={e => handleSearch(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 focus:border-indigo-500 text-white placeholder-zinc-600 rounded-xl pl-10 pr-4 py-3 text-sm outline-none transition-all w-full"
          />
        </div>

        {/* Item type filter */}
        <div className="flex gap-2">
          {ITEM_TYPES.map(t => (
            <button key={t.value} onClick={() => { setItemType(t.value); changeFilter() }}
              className={itemType === t.value
                ? 'px-4 py-2 rounded-xl text-sm font-medium bg-indigo-500/15 border border-indigo-500/40 text-indigo-300 cursor-pointer'
                : 'px-4 py-2 rounded-xl text-sm font-medium bg-zinc-900 border border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200 transition-all cursor-pointer'
              }>
              {t.label}
            </button>
          ))}
        </div>

        {/* Category filter */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map(c => (
            <button key={c.value} onClick={() => { setCategory(c.value); changeFilter() }}
              className={`flex items-center gap-1.5 whitespace-nowrap ${
                category === c.value
                  ? 'px-4 py-2 rounded-xl text-sm font-medium bg-indigo-500/15 border border-indigo-500/40 text-indigo-300 cursor-pointer'
                  : 'px-4 py-2 rounded-xl text-sm font-medium bg-zinc-900 border border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200 transition-all cursor-pointer'
              }`}>
              {CAT_ICON[c.value] ?? (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="7" width="20" height="14" rx="2"/>
                </svg>
              )}
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading skeletons */}
      {loading && (
        <div className="px-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5 animate-pulse">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-zinc-800" />
                <div className="w-16 h-5 rounded-lg bg-zinc-800" />
              </div>
              <div className="h-4 bg-zinc-800 rounded mb-2 w-3/4" />
              <div className="h-3 bg-zinc-800 rounded mb-1 w-1/2" />
              <div className="h-3 bg-zinc-800 rounded mb-4 w-2/3" />
              <div className="border-t border-zinc-800 pt-3 flex justify-between">
                <div className="h-3 bg-zinc-800 rounded w-1/3" />
                <div className="h-3 bg-zinc-800 rounded w-6" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div className="px-6 mb-6">
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 text-amber-400 text-sm flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {error}. The AI job feed refreshes every 5 minutes — try again shortly.
          </div>
        </div>
      )}

      {/* Jobs grid */}
      {!loading && jobs.length > 0 && (
        <div className="px-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">
          {jobs.map(job => {
            const closed = isClosed(job.applicationCloseDate)
            const daysLeft = job.applicationCloseDate
              ? Math.ceil((new Date(job.applicationCloseDate).getTime() - Date.now()) / 86400000)
              : null
            const isExam = job.itemType === 'EXAM' || job.jobType === 'EXAM'

            return (
              <Link key={job.jobCode} to={`/jobs/${job.jobCode}`}
                className={`group bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-5 hover:border-indigo-500/30 hover:bg-zinc-900/80 transition-all duration-200 block ${closed ? 'opacity-60' : ''}`}>

                {/* Top */}
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                    isExam
                      ? 'bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/20 text-amber-400'
                      : 'bg-gradient-to-br from-sky-500/20 to-indigo-500/20 border border-sky-500/20 text-sky-400'
                  }`}>
                    {isExam
                      ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                      : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="10" y1="14" x2="14" y2="14"/></svg>
                    }
                  </div>
                  <div className="flex flex-wrap gap-1.5 justify-end">
                    {job.category && (
                      <span className={`text-xs px-2.5 py-1 rounded-lg font-medium ${
                        job.category === 'CENTRAL'
                          ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/20'
                          : 'bg-violet-500/15 text-violet-400 border border-violet-500/20'
                      }`}>
                        {job.category}
                      </span>
                    )}
                    {isExam
                      ? <span className="text-xs px-2.5 py-1 rounded-lg font-medium bg-amber-500/15 text-amber-400 border border-amber-500/20">Exam</span>
                      : <span className="text-xs px-2.5 py-1 rounded-lg font-medium bg-sky-500/15 text-sky-400 border border-sky-500/20">Job</span>
                    }
                  </div>
                </div>

                {/* Content */}
                <h3 className="font-bold text-white text-sm mb-1 group-hover:text-sky-300 transition-colors line-clamp-2">
                  {job.jobTitle}
                </h3>
                <p className="text-xs text-indigo-400 font-medium mb-0.5">{job.organization}</p>
                {job.department && <p className="text-xs text-zinc-600 mb-1">{job.department}{job.state ? ` · ${job.state}` : ''}</p>}

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 mt-3 border-t border-zinc-800/80">
                  <div className="flex items-center gap-3 text-xs text-zinc-500">
                    {job.vacancies != null && (
                      <span className="flex items-center gap-1">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                        {job.vacancies.toLocaleString('en-IN')}
                      </span>
                    )}
                    {closed
                      ? <span className="text-zinc-600">Closed</span>
                      : daysLeft !== null && daysLeft >= 0 && daysLeft <= 7
                        ? <span className="text-rose-400 font-medium">{daysLeft === 0 ? 'Today!' : `${daysLeft}d left`}</span>
                        : job.applicationCloseDate
                          ? <span>{new Date(job.applicationCloseDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                          : null
                    }
                  </div>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                    className="text-zinc-600 group-hover:text-sky-400 transition-colors shrink-0">
                    <path d="M9 18l6-6-6-6"/>
                  </svg>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      {/* Empty state */}
      {!loading && data && data.totalElements === 0 && (
        <div className="px-6 text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto mb-4">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-zinc-600">
              <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
            </svg>
          </div>
          <h3 className="font-bold text-white mb-1">No jobs found</h3>
          <p className="text-zinc-500 text-sm mb-4">The AI feed refreshes every 5 minutes. Check back soon.</p>
          <button onClick={() => { setCategory(''); setItemType(''); setQ(''); setInputValue('') }}
            className="text-sm text-indigo-400 hover:text-indigo-300 transition-colors">
            Clear all filters
          </button>
        </div>
      )}

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 px-6 pb-10">
          <button
            onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
            disabled={currentPage === 0 || loading}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-zinc-800 bg-zinc-900 text-xs font-medium text-zinc-400 hover:border-zinc-700 hover:text-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M15 18l-6-6 6-6"/></svg>
            Prev
          </button>
          <span className="text-xs text-zinc-500 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2">
            {currentPage + 1} / {data.totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(p => Math.min(data.totalPages - 1, p + 1))}
            disabled={currentPage >= data.totalPages - 1 || loading}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-zinc-800 bg-zinc-900 text-xs font-medium text-zinc-400 hover:border-zinc-700 hover:text-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
            Next
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 18l6-6-6-6"/></svg>
          </button>
        </div>
      )}
    </div>
  )
}
