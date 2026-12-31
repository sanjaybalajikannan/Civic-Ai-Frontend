import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { applicationsApi, type Application, type ApplicationPage } from '../api/applications'

const IcoCheck  = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
const IcoX      = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
const IcoLoader = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 12a9 9 0 11-6.219-8.56"/></svg>
const IcoFile   = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
const IcoArrowRight = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
const IcoPlus   = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
const IcoChat   = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>

type IconFC = () => JSX.Element

interface StatusEntry {
  badgeClass: string
  label: string
  Icon: IconFC
  step: number
  progressWidth: string
}

const STATUS_CONFIG: Record<string, StatusEntry> = {
  DRAFT:        { badgeClass: 'bg-zinc-800 text-zinc-400 border border-zinc-700',               label: 'Draft',        Icon: IcoFile,   step: 0, progressWidth: '10%'  },
  SUBMITTED:    { badgeClass: 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/20',   label: 'Submitted',    Icon: IcoLoader, step: 1, progressWidth: '33%'  },
  UNDER_REVIEW: { badgeClass: 'bg-sky-500/15 text-sky-400 border border-sky-500/20',            label: 'Under Review', Icon: IcoLoader, step: 2, progressWidth: '66%'  },
  APPROVED:     { badgeClass: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20', label: 'Approved',    Icon: IcoCheck,  step: 3, progressWidth: '100%' },
  REJECTED:     { badgeClass: 'bg-rose-500/15 text-rose-400 border border-rose-500/20',         label: 'Rejected',     Icon: IcoX,      step: 3, progressWidth: '100%' },
}

const CAT_AVATAR: Record<string, { abbr: string; from: string; to: string }> = {
  EDUCATION:   { abbr: 'Ed', from: 'from-blue-500',    to: 'to-cyan-500'      },
  HEALTH:      { abbr: 'Hl', from: 'from-rose-500',    to: 'to-pink-500'      },
  AGRICULTURE: { abbr: 'Ag', from: 'from-green-600',   to: 'to-emerald-500'   },
  EMPLOYMENT:  { abbr: 'Em', from: 'from-indigo-600',  to: 'to-violet-500'    },
  HOUSING:     { abbr: 'Ho', from: 'from-amber-500',   to: 'to-orange-500'    },
  WOMEN:       { abbr: 'Wm', from: 'from-fuchsia-500', to: 'to-purple-500'    },
  DISABILITY:  { abbr: 'Di', from: 'from-teal-600',    to: 'to-cyan-500'      },
}
const DEFAULT_CAT = { abbr: 'GS', from: 'from-indigo-500', to: 'to-violet-500' }

type Filter = 'ALL' | 'ACTIVE' | 'APPROVED' | 'REJECTED'

function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.DRAFT
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg font-medium ${cfg.badgeClass}`}>
      <cfg.Icon />{cfg.label}
    </span>
  )
}

function SkeletonCard() {
  return (
    <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5 animate-pulse">
      <div className="flex gap-3">
        <div className="w-10 h-10 rounded-xl bg-zinc-800 shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-zinc-800 rounded w-2/3" />
          <div className="h-3 bg-zinc-800/60 rounded w-1/3" />
          <div className="h-2 bg-zinc-800/40 rounded-full w-full mt-3" />
        </div>
      </div>
    </div>
  )
}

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
  const total    = apps.length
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
    <div className="min-h-full bg-zinc-950">

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden px-6 pt-10 pb-8">
        <div className="absolute -top-10 left-1/4 w-96 h-96 bg-amber-600/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-20 right-1/4 w-64 h-64 bg-indigo-600/8 rounded-full blur-3xl pointer-events-none" />
        <div className="relative">
          <p className="text-xs uppercase tracking-[0.2em] text-indigo-400 font-semibold mb-2">MY APPLICATIONS</p>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent">
            Track Your Applications
          </h1>
          <p className="text-zinc-500 text-base mt-2">Monitor the status of all your scheme and job applications</p>
        </div>
      </div>

      {/* ── Stats Row ────────────────────────────────────────────────────── */}
      {!loading && total > 0 && (
        <div className="px-6 mb-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total',    count: total,    iconBg: 'bg-zinc-800',          iconColor: 'text-zinc-400',    countColor: 'text-white'        },
            { label: 'Active',   count: pending,  iconBg: 'bg-amber-500/15',      iconColor: 'text-amber-400',   countColor: 'text-amber-400'    },
            { label: 'Approved', count: approved, iconBg: 'bg-emerald-500/15',    iconColor: 'text-emerald-400', countColor: 'text-emerald-400'  },
            { label: 'Rejected', count: rejected, iconBg: 'bg-rose-500/15',       iconColor: 'text-rose-400',    countColor: 'text-rose-400'     },
          ].map(stat => (
            <div key={stat.label} className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4">
              <div className={`w-8 h-8 rounded-xl ${stat.iconBg} flex items-center justify-center mb-3`}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={stat.iconColor}>
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
                </svg>
              </div>
              <div className={`text-2xl font-black ${stat.countColor}`}>{stat.count}</div>
              <div className="text-xs uppercase tracking-wider text-zinc-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* ── Filter + Action row ──────────────────────────────────────────── */}
      <div className="px-6 mb-6 flex items-center justify-between gap-3 flex-wrap">
        {total > 0 && (
          <div className="flex gap-2 flex-wrap">
            {(['ALL', 'ACTIVE', 'APPROVED', 'REJECTED'] as Filter[]).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  filter === f
                    ? 'bg-indigo-500/15 border border-indigo-500/40 text-indigo-300'
                    : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}>
                {f === 'ALL' ? `All (${total})` : f === 'ACTIVE' ? `Active (${pending})` : f === 'APPROVED' ? `Approved (${approved})` : `Rejected (${rejected})`}
              </button>
            ))}
          </div>
        )}
        <Link to="/services"
          className="ml-auto flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white px-4 py-2.5 rounded-xl text-sm font-semibold shadow-lg shadow-indigo-500/20 transition-all">
          <IcoPlus /> New Application
        </Link>
      </div>

      {/* ── Loading skeletons ────────────────────────────────────────────── */}
      {loading && (
        <div className="px-6 space-y-3">
          {[1, 2, 3, 4].map(i => <SkeletonCard key={i} />)}
        </div>
      )}

      {/* ── Error ────────────────────────────────────────────────────────── */}
      {error && (
        <div className="px-6 mb-4">
          <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-4 text-rose-400 text-sm">{error}</div>
        </div>
      )}

      {/* ── Empty state ──────────────────────────────────────────────────── */}
      {!loading && total === 0 && (
        <div className="px-6">
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-600/30 to-violet-600/30 border border-indigo-500/30 flex items-center justify-center mx-auto mb-5">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-indigo-400">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
              </svg>
            </div>
            <h3 className="font-bold text-white text-lg mb-2">No applications yet</h3>
            <p className="text-zinc-500 text-sm mb-7 max-w-xs mx-auto">
              Check your eligibility for government schemes and start your first application.
            </p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Link to="/services"
                className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:from-indigo-500 hover:to-violet-500 transition-all shadow-lg shadow-indigo-500/20">
                <IcoPlus /> Browse Schemes
              </Link>
              <Link to="/ai"
                className="flex items-center gap-1.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all">
                <IcoChat /> Ask AI Advisor
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ── Application cards ────────────────────────────────────────────── */}
      {!loading && filtered.length > 0 && (
        <div className="px-6 space-y-3">
          {filtered.map((app: Application) => {
            const status = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.DRAFT
            const catPrefix = app.serviceCode?.split('-')[0] ?? ''
            const cat = CAT_AVATAR[catPrefix] ?? DEFAULT_CAT
            const isInProgress = app.status === 'SUBMITTED' || app.status === 'UNDER_REVIEW'
            return (
              <Link key={app.id} to={`/applications/${app.id}`}
                className="block group bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-5 hover:border-indigo-500/30 hover:bg-zinc-900/80 transition-all duration-200">
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${cat.from} ${cat.to} flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-lg`}>
                    {cat.abbr}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-white text-sm group-hover:text-indigo-300 transition-colors">
                          {app.serviceName}
                        </h3>
                        <p className="text-xs text-zinc-500 mt-1">
                          Applied {new Date(app.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <StatusBadge status={app.status} />
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-zinc-600 group-hover:text-indigo-400 transition-colors">
                          <path d="M9 18l6-6-6-6"/>
                        </svg>
                      </div>
                    </div>

                    {isInProgress && (
                      <div className="mt-3 pt-3 border-t border-zinc-800/80">
                        <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-500 to-indigo-500 rounded-full transition-all duration-500"
                            style={{ width: status.progressWidth }}
                          />
                        </div>
                        <p className="text-xs text-zinc-600 mt-1.5">
                          {app.status === 'UNDER_REVIEW' ? 'Under review by authorities' : 'Waiting for initial review'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      {/* ── Empty filter state ───────────────────────────────────────────── */}
      {!loading && filtered.length === 0 && total > 0 && (
        <div className="px-6 text-center py-8 text-zinc-500 text-sm">
          No {filter.toLowerCase()} applications.
        </div>
      )}

      {/* ── Pagination ───────────────────────────────────────────────────── */}
      {page && page.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 px-6 mt-8 pb-8">
          <button
            onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
            disabled={currentPage === 0 || loading}
            className="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm font-medium text-zinc-400 hover:border-zinc-700 hover:text-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
            ← Prev
          </button>
          <span className="text-sm text-zinc-500 px-2">
            Page {currentPage + 1} of {page.totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(p => Math.min(page.totalPages - 1, p + 1))}
            disabled={currentPage >= page.totalPages - 1 || loading}
            className="px-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm font-medium text-zinc-400 hover:border-zinc-700 hover:text-zinc-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all">
            Next →
          </button>
        </div>
      )}

      <div className="h-8" />
    </div>
  )
}
