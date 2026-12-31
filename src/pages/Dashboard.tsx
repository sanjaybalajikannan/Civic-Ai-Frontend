import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { servicesApi, type PublicService } from '../api/services'
import { jobsApi, type GovernmentJob } from '../api/jobs'
import SchemeStatusBadge from '../components/SchemeStatusBadge'

const CARDS = [
  {
    to: '/ai',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>,
    title: 'AI Assistant',
    desc: 'Ask anything — find schemes, understand eligibility, get application guidance.',
    gradient: 'from-violet-600 to-indigo-600',
    bg: 'bg-violet-50 dark:bg-violet-950/30',
    badge: 'Smart',
    badgeClass: 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white',
  },
  {
    to: '/services',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>,
    title: 'Browse Schemes',
    desc: 'Explore government schemes across health, education, agriculture, housing.',
    gradient: 'from-indigo-600 to-cyan-500',
    bg: 'bg-indigo-50 dark:bg-indigo-950/30',
    badge: null,
    badgeClass: '',
  },
  {
    to: '/jobs',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg>,
    title: 'Government Jobs',
    desc: 'UPSC, SSC, RRB, IBPS and state govt job notifications updated every hour.',
    gradient: 'from-emerald-600 to-teal-500',
    bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    badge: 'Live',
    badgeClass: 'bg-emerald-500 text-white',
  },
  {
    to: '/applications',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>,
    title: 'My Applications',
    desc: 'Track your application status from submission to final decision.',
    gradient: 'from-amber-500 to-orange-500',
    bg: 'bg-amber-50 dark:bg-amber-950/30',
    badge: null,
    badgeClass: '',
  },
]

const PORTALS = [
  { label: 'myScheme.gov.in', url: 'https://www.myscheme.gov.in' },
  { label: 'India.gov.in', url: 'https://india.gov.in' },
  { label: 'PM-KISAN', url: 'https://pmkisan.gov.in' },
  { label: 'Ayushman Bharat', url: 'https://pmjay.gov.in' },
  { label: 'Scholarships Portal', url: 'https://scholarships.gov.in' },
  { label: 'Jan Suraksha', url: 'https://jansuraksha.gov.in' },
]

function getUserName(): string {
  try {
    const token = localStorage.getItem('accessToken')
    if (!token) return 'Citizen'
    const payload = JSON.parse(atob(token.split('.')[1])) as { name?: string; email?: string; sub?: string }
    const raw = payload.name || payload.email || ''
    if (!raw) return 'Citizen'
    const local = raw.includes('@') ? raw.split('@')[0] : raw
    return local.charAt(0).toUpperCase() + local.slice(1)
  } catch { return 'Citizen' }
}

function daysUntil(iso?: string) {
  if (!iso) return null
  return Math.ceil((new Date(iso).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
}

export default function Dashboard() {
  const [closingSoon, setClosingSoon] = useState<PublicService[]>([])
  const [urgentJobs, setUrgentJobs] = useState<GovernmentJob[]>([])
  const [schemeCount, setSchemeCount] = useState<number | null>(null)
  const userName = getUserName()

  useEffect(() => {
    servicesApi.closingSoon().then(setClosingSoon).catch(() => {})
    jobsApi.closingSoon().then(setUrgentJobs).catch(() => {})
    servicesApi.list({ size: 1 }).then(p => setSchemeCount(p.totalElements)).catch(() => {})
  }, [])

  return (
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
      <Navbar />

      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-violet-900 to-indigo-900 text-white py-12 px-4">
        <div className="dot-grid absolute inset-0 opacity-30" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-violet-500/10 rounded-full blur-3xl" />

        <div className="max-w-5xl mx-auto relative">
          <div className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 rounded-full px-3 py-1 text-xs text-indigo-200 mb-4 backdrop-blur-sm">
            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            Government of India · Official Data
          </div>
          <h1 className="text-3xl font-bold mb-2">
            Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-violet-300">{userName}</span>
          </h1>
          <p className="text-indigo-200 text-sm max-w-lg mb-6">
            Your AI-powered guide to government schemes and jobs. Ask questions, check eligibility and track applications.
          </p>
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 bg-white/10 border border-white/15 rounded-xl px-3 py-2 backdrop-blur-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#34D399" strokeWidth="2.5"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
              <span className="text-xs text-indigo-100">{schemeCount != null ? `${schemeCount} Schemes` : 'Schemes available'}</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 border border-white/15 rounded-xl px-3 py-2 backdrop-blur-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#818CF8" strokeWidth="2.5"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg>
              <span className="text-xs text-indigo-100">260+ Job Listings</span>
            </div>
            <div className="flex items-center gap-2 bg-white/10 border border-white/15 rounded-xl px-3 py-2 backdrop-blur-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#C4B5FD" strokeWidth="2.5"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
              <span className="text-xs text-indigo-100">AI-powered · Updated hourly</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Info banner */}
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-2xl p-4 mb-8 flex gap-3 items-start">
          <div className="shrink-0 w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          </div>
          <p className="text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
            <strong>Official information only.</strong> All service data is sourced from official government portals (myscheme.gov.in, pmkisan.gov.in, etc.). CivicAI provides guidance — final eligibility is determined by the respective scheme authority.
          </p>
        </div>

        {/* Action cards bento grid */}
        <h2 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
          {CARDS.map(card => (
            <Link key={card.to} to={card.to}
              className="group bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border border-white/60 dark:border-white/10 rounded-2xl p-5 hover:shadow-brand hover:-translate-y-0.5 transition-all duration-300 flex gap-4">
              <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${card.gradient} flex items-center justify-center text-white shrink-0 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                {card.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm group-hover:text-gradient transition-colors">{card.title}</h3>
                  {card.badge && (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${card.badgeClass}`}>{card.badge}</span>
                  )}
                </div>
                <p className="text-zinc-500 dark:text-zinc-400 text-xs leading-relaxed">{card.desc}</p>
              </div>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                className="text-zinc-300 dark:text-zinc-600 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all self-center shrink-0">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </Link>
          ))}
        </div>

        {/* Closing schemes */}
        {closingSoon.length > 0 && (
          <div className="mb-10">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-6 h-6 rounded-lg bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Schemes Closing Soon</h2>
              <span className="text-xs bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 px-2 py-0.5 rounded-full font-medium">Apply before deadline</span>
              <Link to="/services" className="ml-auto text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
                View all
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </Link>
            </div>
            <div className="grid gap-3">
              {closingSoon.map(s => {
                const days = daysUntil(s.applicationCloseDate)
                return (
                  <Link key={s.serviceCode} to={`/services/${s.serviceCode}`}
                    className="group bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border border-amber-200/60 dark:border-amber-800/30 rounded-2xl p-4 hover:border-amber-400 hover:shadow-card transition-all flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm group-hover:text-gradient transition-colors">{s.serviceName}</h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{s.authority}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <SchemeStatusBadge
                        schemeType={s.schemeType}
                        applicationOpenDate={s.applicationOpenDate}
                        applicationCloseDate={s.applicationCloseDate}
                      />
                      {days !== null && days >= 0 && (
                        <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold mt-1">
                          {days === 0 ? 'Last day!' : `${days}d left`}
                        </p>
                      )}
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        )}

        {/* Urgent jobs */}
        {urgentJobs.length > 0 && (
          <div className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-red-100 dark:bg-red-900/40 flex items-center justify-center">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#EF4444" strokeWidth="2.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
                </div>
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Job Deadlines This Week</h2>
                <span className="text-xs bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full">{urgentJobs.length} closing soon</span>
              </div>
              <Link to="/jobs" className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1">
                View all
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {urgentJobs.slice(0, 4).map(job => {
                const daysLeft = job.applicationCloseDate
                  ? Math.ceil((new Date(job.applicationCloseDate).getTime() - Date.now()) / 86400000)
                  : null
                return (
                  <Link key={job.jobCode} to={`/jobs/${job.jobCode}`}
                    className="group bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border border-red-100/60 dark:border-red-900/30 rounded-2xl p-4 hover:border-red-300 hover:shadow-card transition-all">
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-sm text-zinc-900 dark:text-zinc-100 leading-tight group-hover:text-gradient transition-colors">{job.jobTitle}</h3>
                        <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium mt-0.5">{job.organization}</p>
                        {job.vacancies != null && (
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 flex items-center gap-1">
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                            {job.vacancies.toLocaleString('en-IN')} vacancies
                          </p>
                        )}
                      </div>
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ${
                        daysLeft === 0
                          ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-sm'
                          : 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400'
                      }`}>
                        {daysLeft === 0 ? 'Today!' : daysLeft === 1 ? 'Tomorrow!' : `${daysLeft}d`}
                      </span>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        )}

        {/* Official portals */}
        <div>
          <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-3">Official Portals</p>
          <div className="flex flex-wrap gap-2">
            {PORTALS.map(site => (
              <a key={site.url} href={site.url} target="_blank" rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm border border-indigo-100 dark:border-zinc-700 text-indigo-600 dark:text-indigo-400 px-3.5 py-2 rounded-full hover:border-indigo-400 hover:shadow-sm transition-all">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                {site.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
