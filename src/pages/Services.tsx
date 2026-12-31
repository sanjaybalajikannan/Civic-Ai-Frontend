import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { servicesApi, type PublicService, type Page } from '../api/services'
import Navbar from '../components/Navbar'
import SchemeStatusBadge from '../components/SchemeStatusBadge'

const CATEGORIES = [
  { value: '', label: 'All', color: 'from-indigo-600 to-violet-600' },
  { value: 'EDUCATION', label: 'Education', color: 'from-blue-500 to-indigo-500' },
  { value: 'HEALTH', label: 'Health', color: 'from-rose-500 to-pink-500' },
  { value: 'AGRICULTURE', label: 'Agriculture', color: 'from-emerald-500 to-teal-500' },
  { value: 'EMPLOYMENT', label: 'Employment', color: 'from-amber-500 to-orange-500' },
  { value: 'HOUSING', label: 'Housing', color: 'from-cyan-500 to-sky-500' },
  { value: 'WOMEN', label: 'Women', color: 'from-fuchsia-500 to-purple-500' },
  { value: 'FINANCE', label: 'Finance', color: 'from-violet-500 to-indigo-500' },
  { value: 'PENSION', label: 'Pension', color: 'from-slate-500 to-zinc-500' },
]

const CAT_ICON: Record<string, JSX.Element> = {
  EDUCATION: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>,
  HEALTH: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>,
  AGRICULTURE: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22V12M12 12C12 6 6 2 2 2c0 6 2 10 10 10zM12 12c0-6 6-10 10-10 0 6-2 10-10 10"/></svg>,
  EMPLOYMENT: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg>,
  HOUSING: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  WOMEN: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="6"/><path d="M12 14v8M9 19h6"/></svg>,
  FINANCE: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>,
  PENSION: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>,
}

const SOURCE_FILTERS = [
  { value: '', label: 'All Schemes' },
  { value: 'central', label: 'Central Govt' },
  { value: 'state', label: 'State Schemes' },
]

function isClosed(closeDate?: string) {
  if (!closeDate) return false
  return new Date(closeDate).getTime() < Date.now()
}

function sortWithClosedLast(items: PublicService[]): PublicService[] {
  return [...items].sort((a, b) => {
    const aClosed = isClosed(a.applicationCloseDate)
    const bClosed = isClosed(b.applicationCloseDate)
    if (aClosed !== bClosed) return aClosed ? 1 : -1
    return 0
  })
}

export default function Services() {
  const [services, setServices] = useState<Page<PublicService> | null>(null)
  const [category, setCategory] = useState('')
  const [sourceFilter, setSourceFilter] = useState('')
  const [q, setQ] = useState('')
  const [inputValue, setInputValue] = useState('')
  const [currentPage, setCurrentPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setLoading(true)
    setError('')
    servicesApi.list({ category: category || undefined, q: q || undefined, page: currentPage, size: 15 })
      .then(setServices)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [category, q, currentPage])

  function changeFilter() { setCurrentPage(0) }

  function handleSearch(value: string) {
    setInputValue(value)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setQ(value)
      setCurrentPage(0)
    }, 400)
  }

  const items = services ? sortWithClosedLast(
    services.content.filter(s => {
      if (sourceFilter === 'central') return !s.state
      if (sourceFilter === 'state') return !!s.state
      return true
    })
  ) : []

  return (
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
      <Navbar />

      {/* Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-violet-900 to-indigo-900 text-white py-10 px-4">
        <div className="dot-grid absolute inset-0 opacity-30" />
        <div className="absolute top-0 right-0 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="max-w-5xl mx-auto relative">
          <div className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 rounded-full px-3 py-1 text-xs text-indigo-200 mb-3 backdrop-blur-sm">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
            myScheme.gov.in &amp; Official Portals
          </div>
          <h1 className="text-2xl font-bold mb-1">Government Schemes &amp; Services</h1>
          <p className="text-indigo-200 text-sm">Central and state government welfare schemes — health, education, agriculture, housing &amp; more</p>
          {services && (
            <p className="text-indigo-300 text-xs mt-2 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
              {services.totalElements} schemes available
            </p>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-5">
        {/* Source filter */}
        <div className="flex gap-2 mb-4">
          {SOURCE_FILTERS.map(f => (
            <button key={f.value} onClick={() => { setSourceFilter(f.value); changeFilter() }}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                sourceFilter === f.value
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-brand'
                  : 'bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm border border-indigo-100 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-indigo-400'
              }`}>
              {f.label}
            </button>
          ))}
        </div>

        {/* Category filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
          {CATEGORIES.map(c => (
            <button key={c.value} onClick={() => { setCategory(c.value); changeFilter() }}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                category === c.value
                  ? `bg-gradient-to-r ${c.color} text-white shadow-sm`
                  : 'bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm border border-indigo-100 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:border-indigo-400'
              }`}>
              {CAT_ICON[c.value] ?? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2"/></svg>}
              {c.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          </div>
          <input type="text" placeholder="Search schemes by name, state, or description…"
            value={inputValue} onChange={e => handleSearch(e.target.value)}
            className="w-full bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm border border-indigo-100 dark:border-zinc-700 rounded-2xl pl-10 pr-4 py-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm transition-all" />
        </div>

        {loading && (
          <div className="grid gap-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white/60 dark:bg-zinc-900/60 rounded-2xl h-24 animate-pulse border border-indigo-50 dark:border-zinc-800" />
            ))}
          </div>
        )}
        {error && (
          <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        <div className="grid gap-3">
          {items.map(s => {
            const cat = CATEGORIES.find(c => c.value === s.category)
            const closed = isClosed(s.applicationCloseDate)
            return (
              <Link key={s.serviceCode} to={`/services/${s.serviceCode}`}
                className={`group bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-2xl border p-5 hover:shadow-card transition-all duration-300 ${
                  closed
                    ? 'border-zinc-200 dark:border-zinc-800 opacity-60'
                    : 'border-white/60 dark:border-white/10 hover:border-indigo-200 dark:hover:border-indigo-800/50 hover:-translate-y-0.5'
                }`}>
                <div className="flex justify-between items-start gap-4">
                  <div className="flex gap-3 flex-1 min-w-0">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${cat?.color ?? 'from-indigo-500 to-violet-500'} flex items-center justify-center text-white shrink-0`}>
                      {CAT_ICON[s.category] ?? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2"/></svg>}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-gradient transition-colors text-sm">{s.serviceName}</h2>
                        {closed && <span className="text-xs px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 font-medium">Closed</span>}
                      </div>
                      <p className="text-zinc-500 dark:text-zinc-400 text-xs mt-0.5 line-clamp-2 leading-relaxed">{s.description}</p>
                      {s.eligibilityRules?.length > 0 && (
                        <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1.5 flex items-center gap-1 line-clamp-1">
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                          {s.eligibilityRules[0].description || `${s.eligibilityRules[0].field} ${s.eligibilityRules[0].operator} ${s.eligibilityRules[0].value}`}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <SchemeStatusBadge
                          schemeType={s.schemeType}
                          applicationOpenDate={s.applicationOpenDate}
                          applicationCloseDate={s.applicationCloseDate}
                        />
                        {s.maxBenefitAmount && (
                          <span className="text-xs bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50 rounded-full px-2.5 py-1 font-medium">
                            Up to ₹{s.maxBenefitAmount.toLocaleString('en-IN')}
                          </span>
                        )}
                        {s.state && (
                          <span className="text-xs bg-violet-100 dark:bg-violet-950/50 text-violet-700 dark:text-violet-400 rounded-full px-2.5 py-1 font-medium">{s.state}</span>
                        )}
                        <span className="text-xs text-zinc-400">{s.authority}</span>
                      </div>
                    </div>
                  </div>
                  <span className={`text-xs bg-gradient-to-r ${cat?.color ?? 'from-indigo-500 to-violet-500'} text-white px-2.5 py-1 rounded-full ml-1 shrink-0 font-medium`}>
                    {cat?.label ?? s.category.replace('_', ' ')}
                  </span>
                </div>
              </Link>
            )
          })}
        </div>

        {services && services.totalElements === 0 && !loading && (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-indigo-100 dark:bg-indigo-950/50 flex items-center justify-center mx-auto mb-4">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#6366F1" strokeWidth="1.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            </div>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm">
              No schemes found. Try a different search or{' '}
              <button onClick={() => { setQ(''); setInputValue(''); setCategory(''); setSourceFilter(''); setCurrentPage(0) }}
                className="text-indigo-600 dark:text-indigo-400 underline">
                clear filters
              </button>.
            </p>
          </div>
        )}

        {services && services.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-8">
            <button onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
              disabled={currentPage === 0 || loading}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-indigo-100 dark:border-zinc-700 bg-white/80 dark:bg-zinc-900/80 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:border-indigo-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M15 18l-6-6 6-6"/></svg>
              Prev
            </button>
            <span className="text-xs text-zinc-500 dark:text-zinc-400 bg-white/80 dark:bg-zinc-900/80 border border-indigo-100 dark:border-zinc-700 rounded-xl px-4 py-2">
              {currentPage + 1} / {services.totalPages}
            </span>
            <button onClick={() => setCurrentPage(p => Math.min(services.totalPages - 1, p + 1))}
              disabled={currentPage >= services.totalPages - 1 || loading}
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
