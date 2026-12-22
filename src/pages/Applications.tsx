import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { applicationsApi, type Application, type ApplicationPage } from '../api/applications'
import Navbar from '../components/Navbar'

const STATUS_CONFIG: Record<string, { color: string; bg: string; border: string; label: string; icon: string; step: number }> = {
  DRAFT:        { color: 'text-[#475569]',  bg: 'bg-[#F1F5F9]',   border: 'border-l-[#CBD5E1]',  label: 'Draft',        icon: '📝', step: 0 },
  SUBMITTED:    { color: 'text-[#1D4ED8]',  bg: 'bg-[#DBEAFE]',   border: 'border-l-[#93C5FD]',  label: 'Submitted',    icon: '📤', step: 1 },
  UNDER_REVIEW: { color: 'text-[#B45309]',  bg: 'bg-[#FEF3C7]',   border: 'border-l-[#FDE68A]',  label: 'Under Review', icon: '🔍', step: 2 },
  APPROVED:     { color: 'text-[#15803D]',  bg: 'bg-[#DCFCE7]',   border: 'border-l-[#86EFAC]',  label: 'Approved ✓',   icon: '✅', step: 3 },
  REJECTED:     { color: 'text-[#B91C1C]',  bg: 'bg-[#FEE2E2]',   border: 'border-l-[#FCA5A5]',  label: 'Rejected',     icon: '❌', step: 3 },
}

const STEPS = ['Draft', 'Submitted', 'Under Review', 'Decision']

const CAT_ICONS: Record<string, string> = {
  EDUCATION: '🎓', HEALTH: '🏥', AGRICULTURE: '🌾', EMPLOYMENT: '💼',
  HOUSING: '🏠', WOMEN: '👩', DISABILITY: '♿',
}

type Filter = 'ALL' | 'ACTIVE' | 'APPROVED' | 'REJECTED'

export default function Applications() {
  const [page, setPage] = useState<ApplicationPage | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<Filter>('ALL')
  const [currentPage, setCurrentPage] = useState(0)

  useEffect(() => {
    setLoading(true)
    applicationsApi.list(currentPage)
      .then(setPage)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [currentPage])

  const apps = page?.content ?? []
  const total = apps.length
  const pending = apps.filter(a => ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW'].includes(a.status)).length
  const approved = apps.filter(a => a.status === 'APPROVED').length
  const rejected = apps.filter(a => a.status === 'REJECTED').length

  const filtered = apps.filter(a => {
    if (filter === 'ACTIVE') return ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW'].includes(a.status)
    if (filter === 'APPROVED') return a.status === 'APPROVED'
    if (filter === 'REJECTED') return a.status === 'REJECTED'
    return true
  })

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220]">
      <Navbar />

      <div className="bg-gradient-to-r from-[#1E3A8A] to-[#1D4ED8] text-white py-5 px-4">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-2xl font-bold mb-1">My Applications</h1>
          <p className="text-blue-200 text-sm">Track your government scheme applications</p>
          {total > 0 && (
            <div className="flex gap-6 mt-4">
              {[
                { label: 'Total',    count: total,    color: 'text-white' },
                { label: 'Active',   count: pending,  color: 'text-blue-200' },
                { label: 'Approved', count: approved, color: 'text-[#86EFAC]' },
                { label: 'Rejected', count: rejected, color: 'text-[#FCA5A5]' },
              ].map(stat => (
                <div key={stat.label} className="text-center">
                  <div className={`text-2xl font-bold ${stat.color}`}>{stat.count}</div>
                  <div className="text-xs text-blue-300">{stat.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
          {total > 0 && (
            <div className="flex gap-2 flex-wrap">
              {(['ALL', 'ACTIVE', 'APPROVED', 'REJECTED'] as Filter[]).map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    filter === f
                      ? 'bg-[#1E3A8A] text-white'
                      : 'bg-white dark:bg-[#111A2E] border border-[#E2E8F0] dark:border-[#22304A] text-[#475569] dark:text-[#9AA8BF] hover:border-[#1D4ED8]'
                  }`}>
                  {f === 'ALL'      ? `All (${total})` :
                   f === 'ACTIVE'   ? `Active (${pending})` :
                   f === 'APPROVED' ? `Approved (${approved})` :
                   `Rejected (${rejected})`}
                </button>
              ))}
            </div>
          )}
          <Link to="/services"
            className="ml-auto bg-[#1D4ED8] text-white px-4 py-2 rounded-xl text-sm hover:bg-blue-800 transition-colors">
            + New Application
          </Link>
        </div>

        {loading && (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="bg-white rounded-xl h-28 animate-pulse" />)}
          </div>
        )}
        {error && (
          <div className="bg-[#FEE2E2] border border-[#FCA5A5] rounded-xl p-4 text-[#B91C1C] text-sm">{error}</div>
        )}

        {!loading && total === 0 && (
          <div className="bg-white dark:bg-[#111A2E] rounded-2xl border border-[#E2E8F0] dark:border-[#22304A] p-12 text-center">
            <p className="text-6xl mb-4">📋</p>
            <h3 className="font-semibold text-[#0F172A] dark:text-[#E5EAF3] text-lg mb-2">No applications yet</h3>
            <p className="text-[#475569] dark:text-[#9AA8BF] text-sm mb-6 max-w-sm mx-auto">
              Check your eligibility for government schemes and start your first application.
            </p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Link to="/services"
                className="bg-[#1D4ED8] text-white px-5 py-2.5 rounded-xl text-sm hover:bg-blue-800 transition-colors">
                Browse Schemes
              </Link>
              <Link to="/ai"
                className="bg-[#6D28D9] text-white px-5 py-2.5 rounded-xl text-sm hover:bg-violet-800 transition-colors">
                Ask AI Assistant
              </Link>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {filtered.map((app: Application) => {
            const status = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.DRAFT
            const catPrefix = app.serviceCode?.split('-')[0] ?? ''
            const catIcon = CAT_ICONS[catPrefix] ?? '📋'
            return (
              <Link key={app.id} to={`/applications/${app.id}`}
                className={`block bg-white dark:bg-[#111A2E] rounded-xl border border-[#E2E8F0] dark:border-[#22304A] border-l-4 ${status.border} p-5 hover:shadow-md transition-all group`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-3 flex-1 min-w-0">
                    <div className="text-2xl shrink-0 mt-0.5">{catIcon}</div>
                    <div className="min-w-0 flex-1">
                      <h2 className="font-semibold text-[#0F172A] dark:text-[#E5EAF3] group-hover:text-[#1D4ED8] transition-colors">
                        {app.serviceName}
                      </h2>
                      <p className="text-xs text-[#475569] dark:text-[#9AA8BF] mt-0.5">
                        Applied {new Date(app.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })}
                      </p>

                      <div className="flex items-center gap-1 mt-3">
                        {STEPS.map((step, i) => {
                          const done = i < status.step
                          const active = i === Math.min(status.step, 3)
                          return (
                            <div key={step} className="flex items-center gap-1">
                              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                                app.status === 'APPROVED' && i === 3 ? 'bg-[#15803D] text-white' :
                                app.status === 'REJECTED' && i === 3 ? 'bg-[#B91C1C] text-white' :
                                done || active ? 'bg-[#1D4ED8] text-white' : 'bg-[#E2E8F0] text-[#475569]'
                              }`}>
                                {done || active
                                  ? (i === 3 && app.status === 'REJECTED' ? '✕' : '✓')
                                  : i + 1}
                              </div>
                              <span className={`text-xs hidden md:inline ${done || active ? 'text-[#1D4ED8] font-medium' : 'text-[#475569]'}`}>
                                {step}
                              </span>
                              {i < STEPS.length - 1 && (
                                <div className={`w-5 h-0.5 ${done ? 'bg-[#1D4ED8]' : 'bg-[#E2E8F0]'}`} />
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                  <span className={`text-xs px-3 py-1.5 rounded-full font-medium flex items-center gap-1 ${status.bg} ${status.color} shrink-0`}>
                    <span>{status.icon}</span>
                    <span>{status.label}</span>
                  </span>
                </div>
              </Link>
            )
          })}
        </div>

        {!loading && filtered.length === 0 && total > 0 && (
          <div className="text-center py-8 text-[#475569] text-sm">
            No {filter.toLowerCase()} applications.
          </div>
        )}

        {page && page.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-8">
            <button
              onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
              disabled={currentPage === 0 || loading}
              className="px-4 py-2 rounded-lg border border-[#E2E8F0] bg-white dark:bg-[#111A2E] text-sm font-medium text-[#475569] hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              ← Prev
            </button>
            <span className="text-sm text-[#475569]">
              Page {currentPage + 1} of {page.totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(page.totalPages - 1, p + 1))}
              disabled={currentPage >= page.totalPages - 1 || loading}
              className="px-4 py-2 rounded-lg border border-[#E2E8F0] bg-white dark:bg-[#111A2E] text-sm font-medium text-[#475569] hover:border-[#1D4ED8] hover:text-[#1D4ED8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
