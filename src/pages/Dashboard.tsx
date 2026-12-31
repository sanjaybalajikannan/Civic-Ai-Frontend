import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

import { servicesApi, type PublicService } from '../api/services'
import { jobsApi, type GovernmentJob } from '../api/jobs'
import { applicationsApi, type Application } from '../api/applications'
import SchemeStatusBadge from '../components/SchemeStatusBadge'
import { api } from '../api/client'

// ── icons ──────────────────────────────────────────────────────────────────
const IcoChat    = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/><circle cx="9" cy="10" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="10" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r="1" fill="currentColor" stroke="none"/></svg>
const IcoMonitor = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
const IcoBrief   = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/><line x1="12" y1="12" x2="12" y2="16"/><line x1="10" y1="14" x2="14" y2="14"/></svg>
const IcoFile    = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
const IcoClock   = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
const IcoArrow   = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
const IcoExternal= () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
const IcoUsers   = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
const IcoCheck   = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
const IcoX       = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
const IcoLoader  = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
const IcoShield  = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
const IcoStar    = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
const IcoUser    = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>

// ── types ──────────────────────────────────────────────────────────────────
interface ProfileSnap {
  fullName: string | null
  phone: string | null
  state: string | null
  category: string | null
  annualIncome: number | null
  occupation: string | null
}

// ── helpers ────────────────────────────────────────────────────────────────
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
      <circle cx={cx} cy={cy} r={r} fill="none" strokeWidth={10} stroke="#27272a" />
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

const PORTALS = [
  { label: 'myScheme.gov.in',      url: 'https://www.myscheme.gov.in' },
  { label: 'India.gov.in',         url: 'https://india.gov.in' },
  { label: 'PM-KISAN',             url: 'https://pmkisan.gov.in' },
  { label: 'Scholarships Portal',  url: 'https://scholarships.gov.in' },
  { label: 'Ayushman Bharat',      url: 'https://pmjay.gov.in' },
  { label: 'Jan Suraksha',         url: 'https://jansuraksha.gov.in' },
]

const STATUS_META: Record<string, { label: string; cls: string; Icon: () => JSX.Element }> = {
  APPROVED:      { label: 'Approved',      cls: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20', Icon: IcoCheck },
  SUBMITTED:     { label: 'Submitted',     cls: 'bg-indigo-500/15  text-indigo-400  border border-indigo-500/20',  Icon: IcoLoader },
  UNDER_REVIEW:  { label: 'Under Review',  cls: 'bg-amber-500/15   text-amber-400   border border-amber-500/20',   Icon: IcoLoader },
  DRAFT:         { label: 'Draft',         cls: 'bg-zinc-700/50    text-zinc-400    border border-zinc-600/30',     Icon: IcoFile },
  REJECTED:      { label: 'Rejected',      cls: 'bg-red-500/15     text-red-400     border border-red-500/20',      Icon: IcoX },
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

// ── main component ─────────────────────────────────────────────────────────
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
  const displayName = profileSnap?.fullName
    ? profileSnap.fullName.trim().split(' ')[0]
    : userName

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
    { label: 'Draft',    color: '#52525b', value: allPageApps.filter(a => a.status === 'DRAFT').length },
    { label: 'Rejected', color: '#EF4444', value: allPageApps.filter(a => a.status === 'REJECTED').length },
  ].filter(s => s.value > 0)

  const pendingCount  = allPageApps.filter(a => a.status === 'SUBMITTED' || a.status === 'UNDER_REVIEW').length
  const approvedCount = allPageApps.filter(a => a.status === 'APPROVED').length
  const { pct: profilePct, items: profileItems } = profileCompletion(profileSnap)

  return (
    <div className="min-h-full bg-zinc-950">

      {/* ── HERO ─────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden px-6 pt-10 pb-8">
        {/* Blobs */}
        <div className="absolute -top-20 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-10 right-1/4 w-64 h-64 bg-violet-600/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent" />

        <div className="relative">
          <p className="text-xs uppercase tracking-[0.2em] text-indigo-400 font-semibold mb-3">OVERVIEW</p>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent mb-2">
            {getGreeting()}, {displayName}
          </h1>
          <p className="text-zinc-500 text-base">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>

          {/* Status pills */}
          <div className="flex flex-wrap gap-2 mt-5">
            <div className="inline-flex items-center gap-1.5 bg-zinc-900/80 border border-zinc-800 rounded-full px-3 py-1.5 text-xs text-zinc-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Government Data
            </div>
            <div className="inline-flex items-center gap-1.5 bg-zinc-900/80 border border-zinc-800 rounded-full px-3 py-1.5 text-xs text-zinc-400">
              <IcoShield />
              AI-Verified Schemes
            </div>
            {closingSoon.length > 0 && (
              <div className="inline-flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 rounded-full px-3 py-1.5 text-xs text-amber-400">
                <IcoClock />
                {closingSoon.length} Closing Soon
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── STATS ROW ─────────────────────────────────────────────────────── */}
      <div className="px-6 mb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

          {/* Schemes */}
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/15 flex items-center justify-center text-indigo-400">
                <IcoMonitor />
              </div>
              <span className="text-xs px-2 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-400 border border-indigo-500/20 font-medium">Live</span>
            </div>
            <p className="text-3xl font-black text-white">
              {schemeCount != null ? schemeCount.toLocaleString('en-IN') : <span className="inline-block w-10 h-7 bg-zinc-800 rounded animate-pulse" />}
            </p>
            <p className="text-xs uppercase tracking-wider text-zinc-500 mt-1">Schemes</p>
          </div>

          {/* Jobs */}
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-400">
                <IcoBrief />
              </div>
              <span className="text-xs px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 font-medium">Open</span>
            </div>
            <p className="text-3xl font-black text-white">
              {jobCount != null ? jobCount.toLocaleString('en-IN') : <span className="inline-block w-10 h-7 bg-zinc-800 rounded animate-pulse" />}
            </p>
            <p className="text-xs uppercase tracking-wider text-zinc-500 mt-1">Job Listings</p>
          </div>

          {/* Pending */}
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/15 flex items-center justify-center text-amber-400">
                <IcoClock />
              </div>
              <span className="text-xs px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/20 font-medium">Review</span>
            </div>
            <p className="text-3xl font-black text-white">{pendingCount}</p>
            <p className="text-xs uppercase tracking-wider text-zinc-500 mt-1">Pending Review</p>
          </div>

          {/* Approved */}
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="w-9 h-9 rounded-xl bg-violet-500/15 flex items-center justify-center text-violet-400">
                <IcoCheck />
              </div>
              <span className="text-xs px-2 py-0.5 rounded-lg bg-violet-500/15 text-violet-400 border border-violet-500/20 font-medium">Done</span>
            </div>
            <p className="text-3xl font-black text-white">{approvedCount}</p>
            <p className="text-xs uppercase tracking-wider text-zinc-500 mt-1">Approved</p>
          </div>
        </div>
      </div>

      {/* ── MAIN BENTO GRID ───────────────────────────────────────────────── */}
      <div className="px-6 mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── LEFT (col-span-2) ─────────────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-6">

            {/* Quick Actions */}
            <div className="bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-white">Quick Actions</h2>
                <span className="text-xs text-zinc-600">Navigate fast</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { to: '/services',     Icon: IcoMonitor, label: 'Browse Schemes',  desc: 'Health, education, agriculture & more',       iconBg: 'bg-indigo-500/15 text-indigo-400',  badge: null },
                  { to: '/jobs',         Icon: IcoBrief,   label: 'Jobs & Exams',    desc: 'UPSC, SSC, RRB, state notifications',         iconBg: 'bg-emerald-500/15 text-emerald-400', badge: 'Live' },
                  { to: '/applications', Icon: IcoFile,    label: 'My Applications', desc: 'Track submission to final decision',           iconBg: 'bg-amber-500/15 text-amber-400',    badge: null },
                  { to: '/profile',      Icon: IcoUser,    label: 'Profile & Docs',  desc: 'Complete your profile for better matches',    iconBg: 'bg-violet-500/15 text-violet-400',  badge: null },
                ].map(({ to, Icon, label, desc, iconBg, badge }) => (
                  <Link key={to} to={to}
                    className="group flex items-center gap-4 p-4 rounded-xl border border-zinc-800 hover:border-indigo-500/30 hover:bg-zinc-800/50 transition-all duration-200">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
                      <Icon />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-semibold text-zinc-100">{label}</span>
                        {badge && <span className="text-xs px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 font-medium">{badge}</span>}
                      </div>
                      <p className="text-xs text-zinc-500 truncate">{desc}</p>
                    </div>
                    <span className="text-zinc-600 group-hover:text-indigo-400 transition-colors shrink-0"><IcoArrow /></span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Schemes Closing Soon */}
            {closingSoon.length > 0 && (
              <div className="bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg font-bold text-white">Closing Soon</h2>
                  <Link to="/services" className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors flex items-center gap-1">
                    View all <IcoArrow />
                  </Link>
                </div>
                <div className="space-y-3">
                  {closingSoon.map(s => {
                    const days = daysUntil(s.applicationCloseDate)
                    return (
                      <Link key={s.serviceCode} to={`/services/${s.serviceCode}`}
                        className="group flex items-center gap-4 p-4 rounded-xl border border-zinc-800 hover:border-amber-500/30 hover:bg-zinc-800/50 transition-all duration-200">
                        <div className="w-9 h-9 rounded-xl bg-amber-500/15 flex items-center justify-center text-amber-400 shrink-0">
                          <IcoClock />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-zinc-100 truncate group-hover:text-white transition-colors">{s.serviceName}</p>
                          <p className="text-xs text-zinc-500 mt-0.5">{s.authority}</p>
                        </div>
                        <div className="shrink-0 flex flex-col items-end gap-1">
                          <SchemeStatusBadge
                            schemeType={s.schemeType}
                            applicationOpenDate={s.applicationOpenDate}
                            applicationCloseDate={s.applicationCloseDate}
                          />
                          {days !== null && days >= 0 && (
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-lg ${
                              days === 0 ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                              : days <= 3 ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20'
                              : 'bg-zinc-800 text-zinc-400'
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

            {/* Recent Applications */}
            <div className="bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-white">Recent Applications</h2>
                <Link to="/applications" className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors flex items-center gap-1">
                  View all <IcoArrow />
                </Link>
              </div>
              {myApps.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-zinc-800/60 border border-zinc-700 flex items-center justify-center mb-4 text-zinc-500">
                    <IcoFile />
                  </div>
                  <p className="text-sm font-medium text-zinc-400 mb-1">No applications yet</p>
                  <p className="text-xs text-zinc-600 mb-4">Find a scheme and start your first application</p>
                  <Link to="/services" className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold rounded-xl px-5 py-2.5 text-sm transition-all shadow-lg shadow-indigo-500/20 inline-flex items-center gap-2">
                    Browse Schemes <IcoArrow />
                  </Link>
                </div>
              ) : (
                <div className="space-y-2">
                  {myApps.map(app => {
                    const meta = STATUS_META[app.status] ?? STATUS_META.DRAFT
                    return (
                      <Link key={app.id} to={`/applications/${app.id}`}
                        className="group flex items-center justify-between gap-3 p-4 rounded-xl border border-zinc-800 hover:border-indigo-500/30 hover:bg-zinc-800/50 transition-all duration-200">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-zinc-200 truncate">{app.serviceName}</p>
                          <p className="text-xs text-zinc-500 mt-0.5">
                            {new Date(app.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </p>
                        </div>
                        <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg shrink-0 ${meta.cls}`}>
                          <meta.Icon />
                          {meta.label}
                        </span>
                      </Link>
                    )
                  })}
                  {(appCount ?? 0) > 4 && (
                    <Link to="/applications" className="flex items-center justify-center gap-1 py-2 text-xs text-zinc-500 hover:text-zinc-300 transition-colors">
                      +{(appCount ?? 0) - 4} more applications <IcoArrow />
                    </Link>
                  )}
                </div>
              )}
            </div>

            {/* Browse by Category */}
            <div className="bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-white">Browse by Category</h2>
                <Link to="/services" className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors flex items-center gap-1">
                  All schemes <IcoArrow />
                </Link>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {CATEGORIES.map(cat => (
                  <Link key={cat.value} to={`/services?category=${cat.value}`}
                    className="group flex flex-col items-center gap-2 p-3 rounded-xl border border-zinc-800 hover:border-indigo-500/30 hover:bg-zinc-800/50 transition-all duration-200">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${cat.grad} flex items-center justify-center text-white text-xs font-bold group-hover:scale-110 transition-transform shadow-lg`}>
                      {cat.abbr}
                    </div>
                    <span className="text-xs text-zinc-500 group-hover:text-zinc-300 transition-colors text-center leading-tight">{cat.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* ── RIGHT column ──────────────────────────────────────────────── */}
          <div className="space-y-6">

            {/* AI Advisor promo */}
            <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600/20 to-violet-600/20 border border-indigo-500/20 rounded-2xl p-6">
              <div className="absolute -top-6 -right-6 w-28 h-28 bg-violet-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center mb-4 shadow-lg shadow-indigo-500/30">
                  <IcoChat />
                </div>
                <h3 className="text-base font-bold text-white mb-1">Ask AI Advisor</h3>
                <p className="text-sm text-zinc-400 mb-5">Get personalized guidance on government schemes, eligibility & applications</p>
                <Link to="/ai" className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold rounded-xl px-5 py-2.5 text-sm transition-all shadow-lg shadow-indigo-500/20 inline-flex items-center gap-2 w-full justify-center">
                  <IcoChat /> Start Conversation
                </Link>
              </div>
            </div>

            {/* Application Status Donut */}
            <div className="bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6">
              <h3 className="text-base font-bold text-white mb-5">Application Status</h3>
              {(appCount ?? 0) === 0 ? (
                <div className="flex flex-col items-center py-6 text-center">
                  <p className="text-xs text-zinc-500 mb-2">No applications yet</p>
                  <Link to="/services" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1">
                    Browse schemes <IcoArrow />
                  </Link>
                </div>
              ) : (
                <div className="flex items-center gap-5">
                  <div className="relative shrink-0">
                    <DonutChart segs={statusSegs} />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-base font-black text-white">{appCount}</span>
                    </div>
                  </div>
                  <div className="space-y-2 flex-1 min-w-0">
                    {statusSegs.map(s => (
                      <div key={s.label} className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-2 h-2 rounded-full shrink-0" style={{ background: s.color }} />
                          <span className="text-xs text-zinc-400 truncate">{s.label}</span>
                        </div>
                        <span className="text-xs font-bold text-zinc-200 shrink-0">{s.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Completion */}
            <div className="bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-white">Profile Health</h3>
                <span className={`text-sm font-black ${profilePct === 100 ? 'text-emerald-400' : profilePct >= 60 ? 'text-amber-400' : 'text-rose-400'}`}>
                  {profilePct}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-zinc-800 rounded-full mb-4 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${profilePct === 100 ? 'bg-gradient-to-r from-emerald-500 to-teal-400' : profilePct >= 60 ? 'bg-gradient-to-r from-amber-500 to-orange-400' : 'bg-gradient-to-r from-rose-500 to-red-400'}`}
                  style={{ width: `${profilePct}%` }}
                />
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-2 mb-4">
                {profileItems.map(item => (
                  <div key={item.label} className="flex items-center gap-1.5">
                    {item.done
                      ? <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                      : <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#3f3f46" strokeWidth="3"><circle cx="12" cy="12" r="10"/></svg>}
                    <span className={`text-xs ${item.done ? 'text-zinc-400' : 'text-zinc-600'}`}>{item.label}</span>
                  </div>
                ))}
              </div>
              {profilePct < 100 && (
                <Link to="/profile"
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-zinc-700 hover:border-indigo-500/40 hover:bg-zinc-800/50 text-xs font-semibold text-zinc-300 hover:text-white transition-all">
                  Complete Profile <IcoArrow />
                </Link>
              )}
            </div>

            {/* Job Deadlines */}
            {urgentJobs.length > 0 && (
              <div className="bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-white">Job Deadlines</h3>
                  <Link to="/jobs" className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors flex items-center gap-1">
                    View all <IcoArrow />
                  </Link>
                </div>
                <div className="space-y-3">
                  {urgentJobs.slice(0, 4).map(job => {
                    const d = daysUntil(job.applicationCloseDate)
                    return (
                      <Link key={job.jobCode} to={`/jobs/${job.jobCode}`}
                        className="group flex items-center justify-between gap-3 p-3 rounded-xl border border-zinc-800 hover:border-indigo-500/30 hover:bg-zinc-800/40 transition-all">
                        <div className="flex gap-2.5 flex-1 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {job.organization.slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-zinc-200 truncate">{job.jobTitle}</p>
                            <p className="text-xs text-zinc-500 mt-0.5">{job.organization}</p>
                            {job.vacancies != null && (
                              <p className="text-xs text-zinc-500 flex items-center gap-1 mt-0.5">
                                <IcoUsers />{job.vacancies.toLocaleString('en-IN')} posts
                              </p>
                            )}
                          </div>
                        </div>
                        <span className={`text-xs font-bold px-2 py-1 rounded-lg shrink-0 ${
                          d === 0 ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                          : d != null && d <= 3 ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20'
                          : 'bg-zinc-800 text-zinc-500'
                        }`}>
                          {d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : d != null ? `${d}d` : '—'}
                        </span>
                      </Link>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Official Portals */}
            <div className="bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6">
              <h3 className="text-base font-bold text-white mb-4">Official Portals</h3>
              <div className="space-y-1">
                {PORTALS.map(site => (
                  <a key={site.url} href={site.url} target="_blank" rel="noreferrer"
                    className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-zinc-800/50 text-xs text-zinc-400 hover:text-zinc-200 transition-all group">
                    <span className="font-medium flex items-center gap-2">
                      <IcoStar />
                      {site.label}
                    </span>
                    <span className="text-zinc-600 group-hover:text-indigo-400 transition-colors"><IcoExternal /></span>
                  </a>
                ))}
              </div>
            </div>

            {/* Official notice */}
            <div className="bg-indigo-500/5 border border-indigo-500/15 rounded-2xl px-5 py-4 flex gap-3 items-start">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/15 flex items-center justify-center shrink-0 mt-0.5 text-indigo-400">
                <IcoShield />
              </div>
              <p className="text-xs text-zinc-500 leading-relaxed">
                All scheme and job data is sourced from official government portals. Final eligibility is determined by the respective authority.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
