import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { servicesApi, type PublicService, type Page } from '../api/services'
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
  EDUCATION: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>,
  HEALTH: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>,
  AGRICULTURE: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22V12M12 12C12 6 6 2 2 2c0 6 2 10 10 10zM12 12c0-6 6-10 10-10 0 6-2 10-10 10"/></svg>,
  EMPLOYMENT: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg>,
  HOUSING: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  WOMEN: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="6"/><path d="M12 14v8M9 19h6"/></svg>,
  FINANCE: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>,
  PENSION: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>,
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

function SkeletonCard() {
  return (
    <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5 animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl bg-zinc-800" />
        <div className="w-16 h-5 rounded-lg bg-zinc-800" />
      </div>
      <div className="h-4 bg-zinc-800 rounded-lg w-3/4 mb-2" />
      <div className="h-3 bg-zinc-800/60 rounded-lg w-full mb-1" />
      <div className="h-3 bg-zinc-800/60 rounded-lg w-5/6 mb-4" />
      <div className="pt-3 border-t border-zinc-800 flex justify-between">
        <div className="h-5 bg-zinc-800 rounded-lg w-20" />
        <div className="h-4 w-4 rounded bg-zinc-800" />
      </div>
    </div>
  )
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
    <div className="min-h-full bg-zinc-950">

      {/* Hero */}
      <div className="relative overflow-hidden px-6 pt-10 pb-8">
        <div className="absolute -top-10 left-1/3 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-20 right-1/4 w-56 h-56 bg-violet-600/[0.08] rounded-full blur-3xl pointer-events-none" />
        <div className="relative">
          <p className="text-xs uppercase tracking-[0.2em] text-indigo-400 font-semibold mb-2">Government Schemes</p>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent">
            Find Your Benefits
          </h1>
          <p className="text-zinc-500 text-base mt-2">
            Discover 500+ government schemes you're eligible for
            {services && (
              <span className="ml-2 inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full inline-block" />
                <span className="text-emerald-400 text-sm font-medium">{services.totalElements} available</span>
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="px-6 pb-10">
        {/* Search */}
        <div className="relative mb-5">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          </div>
          <input
            type="text"
            placeholder="Search schemes by name, state, or description…"
            value={inputValue}
            onChange={e => handleSearch(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 focus:border-indigo-500 text-white placeholder-zinc-600 rounded-xl pl-10 pr-4 py-3 text-sm outline-none transition-all w-full"
          />
        </div>

        {/* Source filter */}
        <div className="flex gap-2 mb-3 overflow-x-auto pb-1">
          {SOURCE_FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => { setSourceFilter(f.value); changeFilter() }}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                sourceFilter === f.value
                  ? 'bg-indigo-500/15 border border-indigo-500/40 text-indigo-300'
                  : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Category chips */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-5">
          {CATEGORIES.map(c => (
            <button
              key={c.value}
              onClick={() => { setCategory(c.value); changeFilter() }}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                category === c.value
                  ? 'bg-indigo-500/15 border border-indigo-500/40 text-indigo-300'
                  : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
              }`}
            >
              <span className={category === c.value ? 'text-indigo-400' : 'text-zinc-500'}>
                {CAT_ICON[c.value] ?? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2"/></svg>}
              </span>
              {c.label}
            </button>
          ))}
        </div>

        {/* Results count */}
        {!loading && items.length > 0 && (
          <p className="text-sm text-zinc-500 mb-5">
            Showing <span className="text-zinc-300 font-medium">{items.length}</span> schemes
          </p>
        )}

        {/* Error */}
        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm rounded-xl px-4 py-3 mb-5">
            {error}
          </div>
        )}

        {/* Loading skeletons */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {[1,2,3,4,5,6].map(i => <SkeletonCard key={i} />)}
          </div>
        )}

        {/* Scheme cards */}
        {!loading && items.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {items.map(s => {
              const cat = CATEGORIES.find(c => c.value === s.category)
              const closed = isClosed(s.applicationCloseDate)
              return (
                <Link
                  key={s.serviceCode}
                  to={`/services/${s.serviceCode}`}
                  className={`group bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-5 hover:border-indigo-500/30 hover:bg-zinc-900/80 transition-all duration-200 ${closed ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/20 flex items-center justify-center text-indigo-400`}>
                      {CAT_ICON[s.category] ?? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2"/></svg>}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {s.state
                        ? <span className="text-xs px-2.5 py-1 rounded-lg font-medium bg-violet-500/15 text-violet-400 border border-violet-500/20">{s.state}</span>
                        : <span className="text-xs px-2.5 py-1 rounded-lg font-medium bg-indigo-500/15 text-indigo-400 border border-indigo-500/20">Central</span>
                      }
                      {closed && <span className="text-xs px-2 py-0.5 rounded-lg bg-zinc-800 text-zinc-500 font-medium">Closed</span>}
                    </div>
                  </div>

                  <h3 className="font-bold text-white text-sm mb-2 group-hover:text-indigo-300 transition-colors line-clamp-2">
                    {s.serviceName}
                  </h3>
                  <p className="text-xs text-zinc-500 line-clamp-2 mb-4 leading-relaxed">{s.description}</p>

                  <div className="flex items-center justify-between pt-3 border-t border-zinc-800/80">
                    <div className="flex gap-1.5 flex-wrap">
                      {s.maxBenefitAmount && (
                        <span className="text-xs px-2.5 py-1 rounded-lg font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                          ₹{s.maxBenefitAmount.toLocaleString('en-IN')}
                        </span>
                      )}
                      {cat && cat.value && (
                        <span className="text-xs px-2.5 py-1 rounded-lg font-medium bg-zinc-800 text-zinc-400">
                          {cat.label}
                        </span>
                      )}
                    </div>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-zinc-600 group-hover:text-indigo-400 transition-colors shrink-0">
                      <path d="M9 18l6-6-6-6"/>
                    </svg>
                  </div>
                </Link>
              )
            })}
          </div>
        )}

        {/* Empty state */}
        {!loading && items.length === 0 && services && (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto mb-5">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="1.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            </div>
            <p className="text-white font-semibold text-lg mb-2">No schemes found</p>
            <p className="text-zinc-500 text-sm mb-6">Try a different search term or clear filters</p>
            <button
              onClick={() => { setQ(''); setInputValue(''); setCategory(''); setSourceFilter(''); setCurrentPage(0) }}
              className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold rounded-xl px-5 py-2.5 text-sm transition-all shadow-lg shadow-indigo-500/20"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* Pagination */}
        {services && services.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-10">
            <button
              onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
              disabled={currentPage === 0 || loading}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm font-medium text-zinc-400 hover:border-zinc-700 hover:text-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M15 18l-6-6 6-6"/></svg>
              Prev
            </button>
            <span className="text-sm text-zinc-500 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5">
              {currentPage + 1} / {services.totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(services.totalPages - 1, p + 1))}
              disabled={currentPage >= services.totalPages - 1 || loading}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm font-medium text-zinc-400 hover:border-zinc-700 hover:text-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              Next
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 18l6-6-6-6"/></svg>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
