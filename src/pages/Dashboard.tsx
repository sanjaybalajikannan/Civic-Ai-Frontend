import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { servicesApi, type PublicService } from '../api/services'
import { jobsApi, type GovernmentJob } from '../api/jobs'
import { applicationsApi, type Application } from '../api/applications'
import SchemeStatusBadge from '../components/SchemeStatusBadge'
import { api } from '../api/client'

// ── icons ──────────────────────────────────────────────────────────────────
const IcoChat   = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
const IcoMonitor= () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
const IcoBrief  = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg>
const IcoFile   = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
const IcoClock  = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
const IcoArrow  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
const IcoExternal=()=><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
const IcoUsers  = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
const IcoCheck  = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
const IcoX      = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
const IcoLoader = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>

// ── analytics helpers ──────────────────────────────────────────────────────
interface ProfileSnap {
  fullName: string | null
  phone: string | null
  state: string | null
  category: string | null
  annualIncome: number | null
  occupation: string | null
}

function profileCompletion(p: ProfileSnap | null) {
  if (!p) return { pct: 0, items: [] as { label: string; done: boolean }[] }
  const items = [
    { label: 'Full Name',  done: !!p.fullName },
    { label: 'Phone',      done: !!p.phone },
    { label: 'State',      done: !!p.state },
    { label: 'Category',   done: !!p.category },
    { label: 'Income',     done: p.annualIncome != null },
    { label: 'Occupation', done: !!p.occupation },
  ]
  return { pct: Math.round(items.filter(x => x.done).length / items.length * 100), items }
}

function DonutChart({ segs }: { segs: { color: string; value: number }[] }) {
  const r = 32, cx = 40, cy = 40, circ = 2 * Math.PI * r
  const total = segs.reduce((s, d) => s + d.value, 0)
  let cum = 0
  const computed = segs.filter(s => s.value > 0).map(seg => {
    const offset = cum
    const len = (seg.value / total) * circ
    cum += len
    return { ...seg, len, offset }
  })
  return (
    <svg viewBox="0 0 80 80" className="w-20 h-20" style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={cx} cy={cy} r={r} fill="none" strokeWidth={10} stroke="#E5E7EB" />
      {total > 0 && computed.map((seg, i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="none"
          stroke={seg.color} strokeWidth={10}
          strokeDasharray={`${seg.len} ${circ}`}
          strokeDashoffset={`${-seg.offset}`} />
      ))}
    </svg>
  )
}

const CATEGORIES = [
  { value: 'EDUCATION',   grad: 'from-blue-500 to-cyan-500',       abbr: 'Ed', label: 'Education' },
  { value: 'HEALTH',      grad: 'from-rose-500 to-pink-500',        abbr: 'Hl', label: 'Health' },
  { value: 'AGRICULTURE', grad: 'from-green-600 to-emerald-500',    abbr: 'Ag', label: 'Agriculture' },
  { value: 'EMPLOYMENT',  grad: 'from-indigo-600 to-violet-500',    abbr: 'Em', label: 'Employment' },
  { value: 'HOUSING',     grad: 'from-amber-500 to-orange-500',     abbr: 'Ho', label: 'Housing' },
  { value: 'WOMEN',       grad: 'from-fuchsia-500 to-purple-500',   abbr: 'Wm', label: 'Women' },
]

const QUICK_ACTIONS = [
  { to: '/ai',           Icon: IcoChat,    title: 'AI Advisor',      desc: 'Ask anything about schemes & eligibility',    grad: 'from-violet-600 to-indigo-600',  badge: 'AI',   badgeCls: 'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300' },
  { to: '/services',     Icon: IcoMonitor, title: 'Browse Schemes',  desc: 'Health, education, agriculture & more',      grad: 'from-indigo-600 to-cyan-500',    badge: null,   badgeCls: '' },
  { to: '/jobs',         Icon: IcoBrief,   title: 'Govt Jobs',       desc: 'UPSC, SSC, RRB, IBPS & state notifications', grad: 'from-emerald-600 to-teal-500',   badge: 'Live', badgeCls: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300' },
  { to: '/applications', Icon: IcoFile,    title: 'My Applications', desc: 'Track submission to final decision',          grad: 'from-amber-500 to-orange-500',   badge: null,   badgeCls: '' },
]

const PORTALS = [
  { label: 'myScheme.gov.in',      url: 'https://www.myscheme.gov.in' },
  { label: 'India.gov.in',         url: 'https://india.gov.in' },
  { label: 'PM-KISAN',             url: 'https://pmkisan.gov.in' },
  { label: 'Scholarships Portal',  url: 'https://scholarships.gov.in' },
  { label: 'Ayushman Bharat',      url: 'https://pmjay.gov.in' },
  { label: 'Jan Suraksha',         url: 'https://jansuraksha.gov.in' },
]

const STATUS_META: Record<string, { label: string; cls: string; Icon: () => JSX.Element }> = {
  APPROVED:      { label: 'Approved',      cls: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300', Icon: IcoCheck },
  SUBMITTED:     { label: 'Submitted',     cls: 'bg-indigo-100  dark:bg-indigo-900/40  text-indigo-700  dark:text-indigo-300',  Icon: IcoLoader },
  UNDER_REVIEW:  { label: 'Under Review',  cls: 'bg-amber-100   dark:bg-amber-900/40   text-amber-700   dark:text-amber-300',   Icon: IcoLoader },
  DRAFT:         { label: 'Draft',         cls: 'bg-zinc-100    dark:bg-zinc-800        text-zinc-600    dark:text-zinc-400',    Icon: IcoFile },
  REJECTED:      { label: 'Rejected',      cls: 'bg-red-100     dark:bg-red-900/40     text-red-700     dark:text-red-300',     Icon: IcoX },
}

function getUserName(): string {
  try {
    const token = localStorage.getItem('accessToken')
    if (!token) return 'Citizen'
    const payload = JSON.parse(atob(token.split('.')[1])) as { name?: string; email?: string }
    const raw = payload.name || payload.email || ''
    if (!raw) return 'Citizen'
    const local = raw.includes('@') ? raw.split('@')[0] : raw
    return local.charAt(0).toUpperCase() + local.slice(1)
  } catch { return 'Citizen' }
}

function daysUntil(iso?: string) {
  if (!iso) return null
  return Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000)
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function StatTile({ icon, label, value, sub, accent }: {
  icon: React.ReactNode; label: string; value: string | number | null; sub?: string; accent: string
}) {
  return (
    <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border border-white/60 dark:border-white/10 rounded-2xl p-5 flex items-start gap-4">
      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${accent} flex items-center justify-center text-white shrink-0 shadow-lg`}>
        {icon}
      </div>
      <div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium mb-0.5">{label}</p>
        <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 leading-none">
          {value ?? <span className="inline-block w-10 h-6 bg-zinc-200 dark:bg-zinc-700 rounded animate-pulse" />}
        </p>
        {sub && <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [closingSoon,  setClosingSoon]  = useState<PublicService[]>([])
  const [urgentJobs,   setUrgentJobs]   = useState<GovernmentJob[]>([])
  const [schemeCount,  setSchemeCount]  = useState<number | null>(null)
  const [jobCount,     setJobCount]     = useState<number | null>(null)
  const [myApps,       setMyApps]       = useState<Application[]>([])
  const [allPageApps,  setAllPageApps]  = useState<Application[]>([])
  const [appCount,     setAppCount]     = useState<number | null>(null)
  const [profileSnap,  setProfileSnap]  = useState<ProfileSnap | null>(null)
  const userName = getUserName()

  useEffect(() => {
    servicesApi.closingSoon().then(setClosingSoon).catch(() => {})
    jobsApi.closingSoon().then(setUrgentJobs).catch(() => {})
    servicesApi.list({ size: 1 }).then(p => setSchemeCount(p.totalElements)).catch(() => {})
    jobsApi.list({ size: 1 }).then(p => setJobCount(p.totalElements)).catch(() => {})
    applicationsApi.list(0).then(p => {
      setMyApps(p.content.slice(0, 4))
      setAllPageApps(p.content)
      setAppCount(p.totalElements)
    }).catch(() => {})
    api.get<ProfileSnap>('/api/v1/auth/me').then(data => setProfileSnap(data)).catch(() => {})
  }, [])

  const statusSegs = [
    { label: 'Approved', color: '#10B981', value: allPageApps.filter(a => a.status === 'APPROVED').length },
    { label: 'Pending',  color: '#6366F1', value: allPageApps.filter(a => a.status === 'SUBMITTED' || a.status === 'UNDER_REVIEW').length },
    { label: 'Draft',    color: '#9CA3AF', value: allPageApps.filter(a => a.status === 'DRAFT').length },
    { label: 'Rejected', color: '#EF4444', value: allPageApps.filter(a => a.status === 'REJECTED').length },
  ].filter(s => s.value > 0)

  return (
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
      <Navbar />

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-violet-900 to-indigo-900 text-white px-4 py-10">
        <div className="dot-grid absolute inset-0 opacity-20" />
        <div className="absolute -top-16 -right-16 w-80 h-80 bg-indigo-500/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-violet-500/15 rounded-full blur-3xl" />
        <div className="max-w-6xl mx-auto relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 rounded-full px-3 py-1 text-xs text-indigo-200 mb-3 backdrop-blur-sm">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
              Government of India · Official Data
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold mb-1">
              {getGreeting()},{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-violet-300">{userName}</span>
            </h1>
            <p className="text-indigo-200/80 text-sm max-w-md">
              Your personalised government services hub — schemes, jobs, eligibility & applications.
            </p>
          </div>
          <Link to="/ai"
            className="shrink-0 flex items-center gap-2.5 bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-400 hover:to-violet-400 text-white text-sm font-semibold px-5 py-3 rounded-2xl shadow-lg transition-all duration-200 hover:-translate-y-0.5 w-fit">
            <IcoChat />
            Ask AI Advisor
            <IcoArrow />
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">

        {/* ── KPI Stats ────────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatTile icon={<IcoMonitor />} label="Total Schemes"   value={schemeCount} sub="official programs"  accent="from-indigo-600 to-cyan-500" />
          <StatTile icon={<IcoBrief />}   label="Job Listings"    value={jobCount}    sub="open positions"     accent="from-emerald-600 to-teal-500" />
          <StatTile icon={<IcoFile />}    label="My Applications" value={appCount}    sub="all time"           accent="from-amber-500 to-orange-500" />
          <StatTile icon={<IcoClock />}   label="Closing Soon"    value={closingSoon.length || urgentJobs.length} sub="needs attention" accent="from-rose-500 to-red-600" />
        </div>

        {/* ── Analytics Overview ───────────────────────────────────────── */}
        <div>
          <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-4">Analytics Overview</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

            {/* Application Status Donut */}
            <div className="glass rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                </div>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Application Status</h3>
              </div>
              {(appCount ?? 0) === 0 ? (
                <div className="text-center py-6">
                  <p className="text-xs text-zinc-400 mb-2">No applications yet</p>
                  <Link to="/services" className="text-xs text-indigo-600 dark:text-indigo-400 flex items-center justify-center gap-1">
                    Browse schemes <IcoArrow />
                  </Link>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <div className="relative shrink-0">
                    <DonutChart segs={statusSegs} />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">{appCount}</span>
                    </div>
                  </div>
                  <div className="space-y-1.5 flex-1 min-w-0">
                    {statusSegs.map(s => (
                      <div key={s.label} className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <div className="w-2 h-2 rounded-full shrink-0" style={{ background: s.color }} />
                          <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate">{s.label}</span>
                        </div>
                        <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 shrink-0">{s.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Health */}
            <div className="glass rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-lg bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="2.5"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                </div>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Profile Health</h3>
              </div>
              {(() => {
                const { pct, items } = profileCompletion(profileSnap)
                return (
                  <>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">Completeness</span>
                      <span className={`text-sm font-bold ${pct === 100 ? 'text-emerald-600' : pct >= 60 ? 'text-amber-500' : 'text-rose-500'}`}>{pct}%</span>
                    </div>
                    <div className="w-full h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full mb-3 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${pct === 100 ? 'bg-gradient-to-r from-emerald-500 to-teal-500' : pct >= 60 ? 'bg-gradient-to-r from-amber-500 to-orange-400' : 'bg-gradient-to-r from-rose-500 to-red-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                      {items.map(item => (
                        <div key={item.label} className="flex items-center gap-1.5">
                          {item.done
                            ? <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                            : <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="3"><circle cx="12" cy="12" r="10"/></svg>}
                          <span className={`text-xs ${item.done ? 'text-zinc-600 dark:text-zinc-400' : 'text-zinc-400 dark:text-zinc-600'}`}>{item.label}</span>
                        </div>
                      ))}
                    </div>
                    {pct < 100 && (
                      <Link to="/profile" className="mt-3 text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-medium">
                        Complete profile <IcoArrow />
                      </Link>
                    )}
                  </>
                )
              })()}
            </div>

            {/* Browse by Category */}
            <div className="glass rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2.5"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
                </div>
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Browse by Category</h3>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {CATEGORIES.map(cat => (
                  <Link key={cat.value} to={`/services?category=${cat.value}`}
                    className="flex flex-col items-center gap-1.5 p-2 rounded-xl hover:bg-indigo-50 dark:hover:bg-zinc-800 transition-all group">
                    <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${cat.grad} flex items-center justify-center text-white text-xs font-bold group-hover:scale-110 transition-transform shadow-md`}>
                      {cat.abbr}
                    </div>
                    <span className="text-xs text-zinc-600 dark:text-zinc-400 text-center leading-tight">{cat.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Main 3-column grid ───────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── LEFT (col-span-2) ──────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-6">

            {/* Quick Actions */}
            <div>
              <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-3">Quick Actions</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {QUICK_ACTIONS.map(({ to, Icon, title, desc, grad, badge, badgeCls }) => (
                  <Link key={to} to={to}
                    className="group bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border border-white/60 dark:border-white/10 rounded-2xl p-4 hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 flex gap-4">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${grad} flex items-center justify-center text-white shrink-0 shadow-md group-hover:scale-110 transition-transform duration-300`}>
                      <Icon />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">{title}</span>
                        {badge && <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badgeCls}`}>{badge}</span>}
                      </div>
                      <p className="text-zinc-500 dark:text-zinc-400 text-xs leading-relaxed">{desc}</p>
                    </div>
                    <span className="text-zinc-300 dark:text-zinc-600 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all self-center shrink-0">
                      <IcoArrow />
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Schemes Closing Soon */}
            {closingSoon.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 rounded-lg bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center">
                    <IcoClock />
                  </div>
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Schemes Closing Soon</h2>
                  <span className="text-xs bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full font-medium">
                    {closingSoon.length} schemes
                  </span>
                  <Link to="/services" className="ml-auto text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
                    View all <IcoArrow />
                  </Link>
                </div>
                <div className="space-y-2.5">
                  {closingSoon.map(s => {
                    const days = daysUntil(s.applicationCloseDate)
                    return (
                      <Link key={s.serviceCode} to={`/services/${s.serviceCode}`}
                        className="group flex items-center gap-4 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border border-amber-200/60 dark:border-amber-800/30 rounded-2xl p-4 hover:border-amber-400 dark:hover:border-amber-600 transition-all">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm text-zinc-900 dark:text-zinc-100 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{s.serviceName}</p>
                          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">{s.authority}</p>
                        </div>
                        <div className="shrink-0 flex flex-col items-end gap-1">
                          <SchemeStatusBadge
                            schemeType={s.schemeType}
                            applicationOpenDate={s.applicationOpenDate}
                            applicationCloseDate={s.applicationCloseDate}
                          />
                          {days !== null && days >= 0 && (
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                              days === 0 ? 'bg-red-600 text-white' : days <= 3 ? 'bg-amber-500 text-white' : 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400'
                            }`}>
                              {days === 0 ? 'Last day!' : `${days}d left`}
                            </span>
                          )}
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Official notice */}
            <div className="bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-200/50 dark:border-indigo-800/30 rounded-2xl px-5 py-4 flex gap-3 items-start">
              <div className="w-7 h-7 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center shrink-0 mt-0.5">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#4F46E5" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              </div>
              <p className="text-xs text-indigo-800 dark:text-indigo-300 leading-relaxed">
                <strong>Official data only.</strong> All scheme and job data is sourced from myscheme.gov.in, pmkisan.gov.in and official government portals. CivicAI provides guidance — final eligibility is determined by the respective authority.
              </p>
            </div>
          </div>

          {/* ── RIGHT sidebar ─────────────────────────────────────── */}
          <div className="space-y-6">

            {urgentJobs.length > 0 && (
              <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border border-white/60 dark:border-white/10 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-red-100 dark:bg-red-900/40 flex items-center justify-center">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                    </div>
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Job Deadlines</h3>
                  </div>
                  <Link to="/jobs" className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline">View all</Link>
                </div>
                <div className="space-y-3">
                  {urgentJobs.slice(0, 5).map(job => {
                    const d = daysUntil(job.applicationCloseDate)
                    return (
                      <Link key={job.jobCode} to={`/jobs/${job.jobCode}`}
                        className="group flex items-start justify-between gap-2 p-3 rounded-xl hover:bg-indigo-50/60 dark:hover:bg-zinc-800/60 transition-all">
                        <div className="flex gap-2.5 flex-1 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {job.organization.slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 truncate leading-tight">{job.jobTitle}</p>
                            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">{job.organization}</p>
                            {job.vacancies != null && (
                              <p className="text-xs text-zinc-400 dark:text-zinc-500 flex items-center gap-1 mt-0.5">
                                <IcoUsers />{job.vacancies.toLocaleString('en-IN')} posts
                              </p>
                            )}
                          </div>
                        </div>
                        <span className={`text-xs font-bold px-2 py-1 rounded-full shrink-0 mt-0.5 ${
                          d === 0 ? 'bg-red-600 text-white animate-pulse-slow'
                          : d != null && d <= 3 ? 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400'
                        }`}>
                          {d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : d != null ? `${d}d` : '—'}
                        </span>
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}

            <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border border-white/60 dark:border-white/10 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center">
                    <IcoFile />
                  </div>
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Recent Applications</h3>
                </div>
                <Link to="/applications" className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline">View all</Link>
              </div>
              {myApps.length === 0 ? (
                <div className="text-center py-6">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center mx-auto mb-3">
                    <IcoFile />
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3">No applications yet</p>
                  <Link to="/services" className="text-xs text-indigo-600 dark:text-indigo-400 font-medium hover:underline flex items-center justify-center gap-1">
                    Browse schemes <IcoArrow />
                  </Link>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {myApps.map(app => {
                    const meta = STATUS_META[app.status] ?? STATUS_META.DRAFT
                    return (
                      <Link key={app.id} to={`/applications/${app.id}`}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl hover:bg-indigo-50/60 dark:hover:bg-zinc-800/60 transition-all group">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200 truncate leading-tight">{app.serviceName}</p>
                          <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
                            {new Date(app.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                          </p>
                        </div>
                        <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full shrink-0 ${meta.cls}`}>
                          <meta.Icon />
                          {meta.label}
                        </span>
                      </Link>
                    )
                  })}
                  {(appCount ?? 0) > 4 && (
                    <Link to="/applications" className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center justify-center gap-1 pt-1">
                      +{(appCount ?? 0) - 4} more <IcoArrow />
                    </Link>
                  )}
                </div>
              )}
            </div>

            <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border border-white/60 dark:border-white/10 rounded-2xl p-5">
              <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-3">Official Portals</p>
              <div className="space-y-1.5">
                {PORTALS.map(site => (
                  <a key={site.url} href={site.url} target="_blank" rel="noreferrer"
                    className="flex items-center justify-between text-xs text-zinc-700 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-400 py-2 px-3 rounded-xl hover:bg-indigo-50 dark:hover:bg-zinc-800 transition-all group">
                    <span className="font-medium">{site.label}</span>
                    <span className="text-zinc-400 group-hover:text-indigo-500 transition-colors"><IcoExternal /></span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
