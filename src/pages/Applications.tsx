import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { applicationsApi, type Application, type ApplicationPage } from '../api/applications'
import Navbar from '../components/Navbar'

// ── icons ──────────────────────────────────────────────────────────────────
const IcoCheck  = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
const IcoX      = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
const IcoLoader = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 12a9 9 0 11-6.219-8.56"/></svg>
const IcoFile   = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
const IcoArrow  = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
const IcoPlus   = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
const IcoChat   = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>

type IconFC = () => JSX.Element

interface StatusEntry {
  color: string
  bg: string
  border: string
  label: string
  Icon: IconFC
  step: number
}

const STATUS_CONFIG: Record<string, StatusEntry> = {
  DRAFT:        { color: 'text-zinc-500 dark:text-zinc-400',      bg: 'bg-zinc-100 dark:bg-zinc-800',              border: 'border-l-zinc-300',    label: 'Draft',        Icon: IcoFile,   step: 0 },
  SUBMITTED:    { color: 'text-indigo-700 dark:text-indigo-300',  bg: 'bg-indigo-100 dark:bg-indigo-900/40',       border: 'border-l-indigo-400',  label: 'Submitted',    Icon: IcoLoader, step: 1 },
  UNDER_REVIEW: { color: 'text-amber-700 dark:text-amber-300',    bg: 'bg-amber-100 dark:bg-amber-900/40',         border: 'border-l-amber-400',   label: 'Under Review', Icon: IcoLoader, step: 2 },
  APPROVED:     { color: 'text-emerald-700 dark:text-emerald-300', bg: 'bg-emerald-100 dark:bg-emerald-900/40',   border: 'border-l-emerald-500', label: 'Approved',     Icon: IcoCheck,  step: 3 },
  REJECTED:     { color: 'text-red-700 dark:text-red-300',        bg: 'bg-red-100 dark:bg-red-900/40',             border: 'border-l-red-500',     label: 'Rejected',     Icon: IcoX,      step: 3 },
}

const STEPS = ['Draft', 'Submitted', 'Under Review', 'Decision']

const CAT_AVATAR: Record<string, { abbr: string; grad: string }> = {
  EDUCATION:   { abbr: 'Ed', grad: 'from-blue-500 to-cyan-500' },
  HEALTH:      { abbr: 'Hl', grad: 'from-rose-500 to-pink-500' },
  AGRICULTURE: { abbr: 'Ag', grad: 'from-green-600 to-emerald-500' },
  EMPLOYMENT:  { abbr: 'Em', grad: 'from-indigo-600 to-violet-500' },
  HOUSING:     { abbr: 'Ho', grad: 'from-amber-500 to-orange-500' },
  WOMEN:       { abbr: 'Wm', grad: 'from-fuchsia-500 to-purple-500' },
  DISABILITY:  { abbr: 'Di', grad: 'from-teal-600 to-cyan-500' },
}
const DEFAULT_CAT: { abbr: string; grad: string } = { abbr: 'GS', grad: 'from-indigo-500 to-violet-500' }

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
  const pending  = apps.filter(a => a.status === 'DRAFT' || a.status === 'SUBMITTED' || a.status === 'UNDER_REVIEW').length
  const approved = apps.filter(a => a.status === 'APPROVED').length
  const rejected = apps.filter(a => a.status === 'REJECTED').length

  const filtered = apps.filter(a => {
    if (filter === 'ACTIVE')   return a.status === 'DRAFT' || a.status === 'SUBMITTED' || a.status === 'UNDER_REVIEW'
    if (filter === 'APPROVED') return a.status === 'APPROVED'
    if (filter === 'REJECTED') return a.status === 'REJECTED'
    return true
  })

  return (
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
      <Navbar />

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-violet-900 to-indigo-900 text-white px-4 py-10">
        <div className="dot-grid absolute inset-0 opacity-20" />
        <div className="absolute -top-16 -right-16 w-80 h-80 bg-indigo-500/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-violet-500/15 rounded-full blur-3xl" />
        <div className="max-w-4xl mx-auto relative">
          <div className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 rounded-full px-3 py-1 text-xs text-indigo-200 mb-3 backdrop-blur-sm">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            Application Tracker
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1">My Applications</h1>
          <p className="text-indigo-200/80 text-sm max-w-lg">
            Track your government scheme applications from submission to final decision.
          </p>
          {total > 0 && (
            <div className="flex gap-3 mt-5 flex-wrap">
              {[
                { label: 'Total',    count: total,    cls: 'bg-white/10 border-white/20 text-white' },
                { label: 'Active',   count: pending,  cls: 'bg-indigo-500/20 border-indigo-400/30 text-indigo-200' },
                { label: 'Approved', count: approved, cls: 'bg-emerald-500/20 border-emerald-400/30 text-emerald-200' },
                { label: 'Rejected', count: rejected, cls: 'bg-red-500/20 border-red-400/30 text-red-200' },
              ].map(stat => (
                <div key={stat.label} className={`flex items-center gap-2 px-4 py-2 rounded-xl border backdrop-blur-sm ${stat.cls}`}>
                  <span className="text-lg font-bold leading-none">{stat.count}</span>
                  <span className="text-xs">{stat.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">

        {/* ── Filter + Action row ───────────────────────────────────── */}
        <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
          {total > 0 && (
            <div className="flex gap-2 flex-wrap">
              {(['ALL', 'ACTIVE', 'APPROVED', 'REJECTED'] as Filter[]).map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                    filter === f
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-white/80 dark:bg-zinc-800/80 backdrop-blur-sm border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-indigo-400 dark:hover:border-indigo-500'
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
            className="ml-auto flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-md transition-all duration-200 hover:-translate-y-0.5">
            <IcoPlus /> New Application
          </Link>
        </div>

        {/* ── Loading skeletons ─────────────────────────────────────── */}
        {loading && (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border border-white/60 dark:border-white/10 rounded-2xl h-28 animate-pulse" />
            ))}
          </div>
        )}

        {/* ── Error ────────────────────────────────────────────────── */}
        {error && (
          <div className="bg-red-50/80 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-2xl p-4 text-red-700 dark:text-red-400 text-sm mb-4">{error}</div>
        )}

        {/* ── Empty state ───────────────────────────────────────────── */}
        {!loading && total === 0 && (
          <div className="glass rounded-2xl p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center mx-auto mb-4 shadow-lg">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
            </div>
            <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 text-lg mb-2">No applications yet</h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-6 max-w-sm mx-auto">
              Check your eligibility for government schemes and start your first application.
            </p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Link to="/services"
                className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:from-indigo-500 hover:to-violet-500 transition-all shadow-md">
                <IcoPlus /> Browse Schemes
              </Link>
              <Link to="/ai"
                className="flex items-center gap-1.5 bg-white/80 dark:bg-zinc-900/80 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 px-5 py-2.5 rounded-xl text-sm font-semibold hover:border-indigo-400 transition-all">
                <IcoChat /> Ask AI Advisor
              </Link>
            </div>
          </div>
        )}

        {/* ── Application cards ─────────────────────────────────────── */}
        <div className="space-y-3">
          {filtered.map((app: Application) => {
            const status = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.DRAFT
            const catPrefix = app.serviceCode?.split('-')[0] ?? ''
            const catAv = CAT_AVATAR[catPrefix] ?? DEFAULT_CAT
            return (
              <Link key={app.id} to={`/applications/${app.id}`}
                className={`block bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border border-white/60 dark:border-white/10 border-l-4 ${status.border} rounded-2xl p-5 hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 group`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex gap-3 flex-1 min-w-0">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${catAv.grad} flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-md`}>
                      {catAv.abbr}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                        {app.serviceName}
                      </h2>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        Applied {new Date(app.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })}
                      </p>

                      {/* Progress stepper */}
                      <div className="flex items-center gap-1 mt-3">
                        {STEPS.map((step, i) => {
                          const done   = i < status.step
                          const active = i === Math.min(status.step, 3)
                          const isApprovedLast = app.status === 'APPROVED' && i === 3
                          const isRejectedLast = app.status === 'REJECTED'  && i === 3
                          return (
                            <div key={step} className="flex items-center gap-1">
                              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                                isApprovedLast ? 'bg-emerald-600 text-white' :
                                isRejectedLast ? 'bg-red-600 text-white' :
                                done || active ? 'bg-indigo-600 text-white' :
                                'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400'
                              }`}>
                                {done || active
                                  ? (i === 3 && app.status === 'REJECTED' ? '✕' : '✓')
                                  : i + 1}
                              </div>
                              <span className={`text-xs hidden md:inline ${done || active ? 'text-indigo-600 dark:text-indigo-400 font-medium' : 'text-zinc-400 dark:text-zinc-600'}`}>
                                {step}
                              </span>
                              {i < STEPS.length - 1 && (
                                <div className={`w-5 h-0.5 ${done ? 'bg-indigo-500' : 'bg-zinc-200 dark:bg-zinc-700'}`} />
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                  <span className={`text-xs px-3 py-1.5 rounded-full font-medium flex items-center gap-1.5 shrink-0 ${status.bg} ${status.color}`}>
                    <status.Icon />
                    {status.label}
                  </span>
                </div>
              </Link>
            )
          })}
        </div>

        {/* ── Empty filter state ────────────────────────────────────── */}
        {!loading && filtered.length === 0 && total > 0 && (
          <div className="text-center py-8 text-zinc-500 dark:text-zinc-400 text-sm">
            No {filter.toLowerCase()} applications.
          </div>
        )}

        {/* ── Pagination ────────────────────────────────────────────── */}
        {page && page.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-8">
            <button
              onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
              disabled={currentPage === 0 || loading}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm border border-zinc-200 dark:border-zinc-700 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:border-indigo-400 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
              ← Prev
            </button>
            <span className="text-sm text-zinc-500 dark:text-zinc-400 px-2">
              Page {currentPage + 1} of {page.totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(page.totalPages - 1, p + 1))}
              disabled={currentPage >= page.totalPages - 1 || loading}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm border border-zinc-200 dark:border-zinc-700 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:border-indigo-400 hover:text-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all">
              Next →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
