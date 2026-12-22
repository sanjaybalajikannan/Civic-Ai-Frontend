import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { jobsApi, type GovernmentJob, type JobPage } from '../api/jobs'
import Navbar from '../components/Navbar'
import SchemeStatusBadge from '../components/SchemeStatusBadge'

const CATEGORIES = [
  { value: '', label: 'All', icon: '🏛️' },
  { value: 'CENTRAL', label: 'Central', icon: '🇮🇳' },
  { value: 'STATE', label: 'State', icon: '🏢' },
  { value: 'BANKING', label: 'Banking', icon: '🏦' },
  { value: 'DEFENCE', label: 'Defence', icon: '⚔️' },
  { value: 'RAILWAYS', label: 'Railways', icon: '🚂' },
]

const ITEM_TYPES = [
  { value: '', label: 'All' },
  { value: 'JOB', label: 'Jobs' },
  { value: 'EXAM', label: 'Exams' },
]

const JOB_TYPE_COLOR: Record<string, string> = {
  EXAM:    'bg-[#EDE9FE] text-[#6D28D9]',
  DIRECT:  'bg-[#DCFCE7] text-[#15803D]',
  WALK_IN: 'bg-[#FEF3C7] text-[#B45309]',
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
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220]">
      <Navbar />

      <div className="bg-gradient-to-r from-[#1E3A8A] to-[#1D4ED8] text-white py-5 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-blue-200 text-sm mb-1">Updated by AI every 5 minutes</p>
              <h1 className="text-2xl font-bold mb-1">Government Jobs &amp; Exams</h1>
              <p className="text-blue-100 text-sm">Central &amp; State government notifications — UPSC, SSC, RRB, IBPS and more</p>
            </div>
            <div className="text-right hidden md:block">
              <div className="flex items-center gap-1.5 justify-end mb-1">
                <span className="w-2 h-2 bg-[#2DD4BF] rounded-full animate-pulse" />
                <span className="text-xs text-blue-200">AI-powered feed</span>
              </div>
              {lastUpdated && (
                <p className="text-xs text-blue-300">
                  Last refreshed: {lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </p>
              )}
            </div>
          </div>
          {data && (
            <div className="mt-4">
              <div className="text-center inline-block">
                <div className="text-2xl font-bold">{data.totalElements}</div>
                <div className="text-xs text-blue-200">Active Listings</div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Type filter */}
        <div className="flex gap-2 mb-4">
          {ITEM_TYPES.map(t => (
            <button key={t.value} onClick={() => { setItemType(t.value); changeFilter() }}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                itemType === t.value ? 'bg-[#1E3A8A] text-white' : 'bg-white dark:bg-[#111A2E] border border-[#E2E8F0] dark:border-[#22304A] text-[#475569] dark:text-[#9AA8BF]'
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Category filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
          {CATEGORIES.map(c => (
            <button key={c.value} onClick={() => { setCategory(c.value); changeFilter() }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                category === c.value
                  ? 'bg-[#1E3A8A] text-white'
                  : 'bg-white dark:bg-[#111A2E] border border-[#E2E8F0] dark:border-[#22304A] text-[#475569] dark:text-[#9AA8BF] hover:border-[#1D4ED8]'
              }`}>
              <span>{c.icon}</span><span>{c.label}</span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-5">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#475569] text-sm">🔍</span>
          <input type="text" placeholder="Search by title, organization, state…"
            value={inputValue} onChange={e => handleSearch(e.target.value)}
            className="w-full border border-[#E2E8F0] bg-white dark:bg-[#111A2E] dark:border-[#22304A] dark:text-[#E5EAF3] rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] text-sm shadow-sm" />
        </div>

        {loading && (
          <div className="space-y-3">
            {[1,2,3,4].map(i => <div key={i} className="bg-white rounded-xl h-28 animate-pulse" />)}
          </div>
        )}

        {error && (
          <div className="bg-[#FEF3C7] border border-[#FDE68A] rounded-xl p-4 text-[#B45309] text-sm">
            ⚠️ {error}. The AI job feed refreshes every 5 minutes — try again shortly.
          </div>
        )}

        <div className="space-y-3">
          {jobs.map(job => {
            const closed = isClosed(job.applicationCloseDate)
            const daysLeft = job.applicationCloseDate
              ? Math.ceil((new Date(job.applicationCloseDate).getTime() - Date.now()) / 86400000)
              : null

            return (
              <Link key={job.jobCode} to={`/jobs/${job.jobCode}`}
                className={`block bg-white dark:bg-[#111A2E] rounded-xl border p-5 hover:shadow-sm transition-all group ${
                  closed ? 'border-[#E2E8F0] opacity-60' : 'border-[#E2E8F0] dark:border-[#22304A] hover:border-[#1D4ED8]'
                }`}>
                <div className="flex justify-between items-start gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h2 className="font-semibold text-[#0F172A] dark:text-[#E5EAF3] group-hover:text-[#1D4ED8] transition-colors">
                        {job.jobTitle}
                      </h2>
                      {job.jobType && (
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${JOB_TYPE_COLOR[job.jobType] ?? 'bg-[#F1F5F9] text-[#475569]'}`}>
                          {job.jobType}
                        </span>
                      )}
                      {closed && (
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-[#FEE2E2] text-[#B91C1C]">
                          Closed
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#1D4ED8] font-medium">{job.organization}</p>
                    <p className="text-xs text-[#475569] mt-0.5">{job.department}{job.state ? ` · ${job.state}` : ''}</p>
                    {job.qualifications?.length > 0 && (
                      <p className="text-xs text-[#475569] mt-1 line-clamp-1">
                        🎓 {job.qualifications[0]}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-3 mt-2 text-xs text-[#475569]">
                      {job.vacancies != null && (
                        <span className="flex items-center gap-1">👥 {job.vacancies.toLocaleString('en-IN')} vacancies</span>
                      )}
                      {job.salary && (
                        <span className="flex items-center gap-1">💰 {job.salary}</span>
                      )}
                      {job.minAge != null && job.maxAge != null && (
                        <span className="flex items-center gap-1">🎂 Age {job.minAge}–{job.maxAge} yrs</span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <SchemeStatusBadge
                      applicationOpenDate={job.applicationOpenDate}
                      applicationCloseDate={job.applicationCloseDate}
                    />
                    {!closed && job.applicationCloseDate && daysLeft !== null && daysLeft >= 0 && (
                      <span className="text-xs text-[#475569]">
                        Last date: {new Date(job.applicationCloseDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        {data && data.totalElements === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-5xl mb-3">🏛️</p>
            <h3 className="font-semibold text-[#475569] mb-2">No jobs found</h3>
            <p className="text-[#475569] text-sm">The AI feed refreshes every 5 minutes. Check back soon.</p>
          </div>
        )}

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-8">
            <button
              onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
              disabled={currentPage === 0 || loading}
              className="px-4 py-2 rounded-lg border border-[#E2E8F0] bg-white dark:bg-[#111A2E] text-sm font-medium text-[#475569] hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              ← Prev
            </button>
            <span className="text-sm text-[#475569]">
              Page {currentPage + 1} of {data.totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(data.totalPages - 1, p + 1))}
              disabled={currentPage >= data.totalPages - 1 || loading}
              className="px-4 py-2 rounded-lg border border-[#E2E8F0] bg-white dark:bg-[#111A2E] text-sm font-medium text-[#475569] hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
