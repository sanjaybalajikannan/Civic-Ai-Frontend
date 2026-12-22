import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { servicesApi, type PublicService, type Page } from '../api/services'
import Navbar from '../components/Navbar'
import SchemeStatusBadge from '../components/SchemeStatusBadge'

const CATEGORIES = [
  { value: '', label: 'All', icon: '🏛️' },
  { value: 'EDUCATION', label: 'Education', icon: '🎓' },
  { value: 'HEALTH', label: 'Health', icon: '🏥' },
  { value: 'AGRICULTURE', label: 'Agriculture', icon: '🌾' },
  { value: 'EMPLOYMENT', label: 'Employment', icon: '💼' },
  { value: 'HOUSING', label: 'Housing', icon: '🏠' },
  { value: 'WOMEN', label: 'Women', icon: '👩' },
  { value: 'FINANCE', label: 'Finance', icon: '💳' },
  { value: 'PENSION', label: 'Pension', icon: '👴' },
]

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

  // Source filter applied client-side on the fetched page so it uses the real state field
  const items = services ? sortWithClosedLast(
    services.content.filter(s => {
      if (sourceFilter === 'central') return !s.state
      if (sourceFilter === 'state') return !!s.state
      return true
    })
  ) : []

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220]">
      <Navbar />

      <div className="bg-gradient-to-r from-[#1E3A8A] to-[#1D4ED8] text-white py-5 px-4">
        <div className="max-w-5xl mx-auto">
          <p className="text-blue-300 text-xs font-medium mb-1 uppercase tracking-widest">myScheme.gov.in &amp; Official Portals</p>
          <h1 className="text-2xl font-bold mb-1">Government Schemes &amp; Services</h1>
          <p className="text-blue-200 text-sm">Central and state government welfare schemes — health, education, agriculture, housing &amp; more</p>
          {services && (
            <p className="text-blue-300 text-xs mt-2">{services.totalElements} schemes available</p>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-4">
        {/* Source filter */}
        <div className="flex gap-2 mb-4">
          {SOURCE_FILTERS.map(f => (
            <button key={f.value} onClick={() => { setSourceFilter(f.value); changeFilter() }}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                sourceFilter === f.value ? 'bg-[#1E3A8A] text-white' : 'bg-white dark:bg-[#111A2E] border border-[#E2E8F0] dark:border-[#22304A] text-[#475569] dark:text-[#9AA8BF]'
              }`}>
              {f.label}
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
              <span>{c.icon}</span>
              <span>{c.label}</span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-5">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#475569] text-sm">🔍</span>
          <input type="text" placeholder="Search schemes by name, state, or description…"
            value={inputValue} onChange={e => handleSearch(e.target.value)}
            className="w-full border border-[#E2E8F0] bg-white dark:bg-[#111A2E] dark:border-[#22304A] dark:text-[#E5EAF3] rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] text-sm shadow-sm" />
        </div>

        {loading && (
          <div className="grid gap-4">
            {[1, 2, 3].map(i => <div key={i} className="bg-white rounded-xl h-24 animate-pulse" />)}
          </div>
        )}
        {error && <p className="text-[#B91C1C] text-sm">{error}</p>}

        <div className="grid gap-3">
          {items.map(s => {
            const cat = CATEGORIES.find(c => c.value === s.category)
            const closed = isClosed(s.applicationCloseDate)
            return (
              <Link key={s.serviceCode} to={`/services/${s.serviceCode}`}
                className={`bg-white dark:bg-[#111A2E] rounded-xl border p-5 hover:shadow-md transition-all group ${
                  closed ? 'border-[#E2E8F0] opacity-60' : 'border-[#E2E8F0] dark:border-[#22304A] hover:border-[#1D4ED8]'
                }`}>
                <div className="flex justify-between items-start">
                  <div className="flex gap-3 flex-1 min-w-0">
                    <div className="text-2xl shrink-0">{cat?.icon ?? '📋'}</div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <h2 className="font-semibold text-[#0F172A] dark:text-[#E5EAF3] group-hover:text-[#1D4ED8] transition-colors">{s.serviceName}</h2>
                        {closed && <span className="text-xs px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#B91C1C] font-medium">Closed</span>}
                      </div>
                      <p className="text-[#475569] dark:text-[#9AA8BF] text-sm mt-0.5 line-clamp-2">{s.description}</p>
                      {s.eligibilityRules?.length > 0 && (
                        <p className="text-xs text-[#475569] mt-1 line-clamp-1">
                          ✅ {s.eligibilityRules[0].description || `${s.eligibilityRules[0].field} ${s.eligibilityRules[0].operator} ${s.eligibilityRules[0].value}`}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <SchemeStatusBadge
                          schemeType={s.schemeType}
                          applicationOpenDate={s.applicationOpenDate}
                          applicationCloseDate={s.applicationCloseDate}
                        />
                        {s.maxBenefitAmount && (
                          <span className="text-xs bg-[#DCFCE7] text-[#15803D] border border-[#86EFAC] rounded-full px-2.5 py-1 font-medium">
                            Up to ₹{s.maxBenefitAmount.toLocaleString('en-IN')}
                          </span>
                        )}
                        {s.state && (
                          <span className="text-xs bg-[#EDE9FE] text-[#6D28D9] rounded-full px-2.5 py-1 font-medium">{s.state}</span>
                        )}
                        <span className="text-xs text-[#475569]">{s.authority}</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-xs bg-[#CCFBF1] text-[#0F766E] px-2 py-1 rounded-full ml-4 shrink-0 font-medium">
                    {cat?.label ?? s.category.replace('_', ' ')}
                  </span>
                </div>
              </Link>
            )
          })}
        </div>

        {services && services.totalElements === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-[#475569] text-4xl mb-3">🔍</p>
            <p className="text-[#475569]">
              No schemes found. Try a different search or{' '}
              <button onClick={() => { setQ(''); setInputValue(''); setCategory(''); setSourceFilter(''); setCurrentPage(0) }} className="text-[#1D4ED8] underline">
                clear filters
              </button>.
            </p>
          </div>
        )}

        {/* Pagination */}
        {services && services.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-8">
            <button
              onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
              disabled={currentPage === 0 || loading}
              className="px-4 py-2 rounded-lg border border-[#E2E8F0] bg-white dark:bg-[#111A2E] text-sm font-medium text-[#475569] hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              ← Prev
            </button>
            <span className="text-sm text-[#475569]">
              Page {currentPage + 1} of {services.totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(services.totalPages - 1, p + 1))}
              disabled={currentPage >= services.totalPages - 1 || loading}
              className="px-4 py-2 rounded-lg border border-[#E2E8F0] bg-white dark:bg-[#111A2E] text-sm font-medium text-[#475569] hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
