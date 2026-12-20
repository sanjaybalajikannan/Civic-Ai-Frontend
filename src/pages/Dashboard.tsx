import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { servicesApi, type PublicService } from '../api/services'
import { jobsApi, type GovernmentJob } from '../api/jobs'
import SchemeStatusBadge from '../components/SchemeStatusBadge'

const CARDS = [
  {
    to: '/ai',
    icon: '🤖',
    title: 'AI Assistant',
    desc: 'Ask anything — find schemes, understand eligibility, get application guidance.',
    iconBg: 'bg-[#EDE9FE]',
    badge: 'Smart',
    badgeColor: 'bg-[#6D28D9] text-white',
  },
  {
    to: '/services',
    icon: '📋',
    title: 'Browse Schemes',
    desc: 'Explore government schemes across health, education, agriculture, housing.',
    iconBg: 'bg-[#DBEAFE]',
    badge: null,
    badgeColor: '',
  },
  {
    to: '/jobs',
    icon: '💼',
    title: 'Government Jobs',
    desc: 'UPSC, SSC, RRB, IBPS and state govt job notifications updated every hour.',
    iconBg: 'bg-[#CCFBF1]',
    badge: 'AI Feed',
    badgeColor: 'bg-[#0F766E] text-white',
  },
  {
    to: '/applications',
    icon: '📁',
    title: 'My Applications',
    desc: 'Track your application status from submission to final decision.',
    iconBg: 'bg-[#DCFCE7]',
    badge: null,
    badgeColor: '',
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
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220]">
      <Navbar />

      {/* Hero */}
      <div className="bg-gradient-to-r from-[#1E3A8A] to-[#1D4ED8] text-white py-10 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5 select-none pointer-events-none flex items-center justify-end pr-8">
          <span className="text-[160px] leading-none">🏛️</span>
        </div>
        <div className="max-w-5xl mx-auto relative">
          <p className="text-blue-300 text-xs font-medium mb-1 uppercase tracking-widest">Government of India</p>
          <h1 className="text-2xl font-bold mb-1">
            Welcome back, <span className="text-[#2DD4BF]">{userName}</span>
          </h1>
          <p className="text-blue-200 text-sm max-w-lg">
            Your AI-powered guide to government schemes and jobs. Ask questions, check eligibility and track applications.
          </p>
          <div className="flex flex-wrap gap-4 mt-5">
            <div className="flex items-center gap-1.5 text-xs text-blue-200">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full"></span>
              {schemeCount != null ? `${schemeCount} Scheme${schemeCount !== 1 ? 's' : ''} available` : 'Schemes available'}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-blue-200">
              <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
              15+ Jobs this week
            </div>
            <div className="flex items-center gap-1.5 text-xs text-blue-200">
              <span className="w-1.5 h-1.5 bg-[#2DD4BF] rounded-full animate-pulse"></span>
              AI-powered · Updated hourly
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-7">
        {/* Info banner */}
        <div className="bg-[#FEF3C7] border border-[#FDE68A] rounded-xl p-3.5 mb-7 flex gap-3 items-start">
          <span className="text-[#B45309] text-base shrink-0">ℹ️</span>
          <p className="text-xs text-[#92400E] leading-relaxed">
            <strong>Official information only.</strong> All service data is sourced from official government portals (myscheme.gov.in, pmkisan.gov.in, etc.). CivicAI provides guidance — final eligibility is determined by the respective scheme authority.
          </p>
        </div>

        {/* Action cards */}
        <h2 className="text-xs font-semibold text-[#475569] uppercase tracking-wider mb-3">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
          {CARDS.map(card => (
            <Link key={card.to} to={card.to}
              className="bg-white dark:bg-[#111A2E] rounded-xl border border-[#E2E8F0] dark:border-[#22304A] p-4 hover:shadow-md hover:-translate-y-0.5 transition-all flex gap-4 group">
              <div className={`w-10 h-10 ${card.iconBg} rounded-xl flex items-center justify-center text-xl shrink-0`}>
                {card.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <h3 className="font-semibold text-[#0F172A] dark:text-[#E5EAF3] text-sm group-hover:text-[#1D4ED8] transition-colors">{card.title}</h3>
                  {card.badge && (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${card.badgeColor}`}>{card.badge}</span>
                  )}
                </div>
                <p className="text-[#475569] dark:text-[#9AA8BF] text-xs leading-relaxed">{card.desc}</p>
              </div>
              <span className="text-[#CBD5E1] group-hover:text-[#1D4ED8] transition-colors text-lg self-center shrink-0">›</span>
            </Link>
          ))}
        </div>

        {/* Closing schemes */}
        {closingSoon.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-[#B45309]">⚠</span>
              <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#E5EAF3]">Schemes Closing Soon</h2>
              <span className="text-xs bg-[#FEF3C7] text-[#B45309] px-2 py-0.5 rounded-full font-medium">Apply before deadline</span>
              <Link to="/services" className="ml-auto text-xs text-[#1D4ED8] hover:underline">View all →</Link>
            </div>
            <div className="grid gap-2.5">
              {closingSoon.map(s => {
                const days = daysUntil(s.applicationCloseDate)
                return (
                  <Link key={s.serviceCode} to={`/services/${s.serviceCode}`}
                    className="bg-white dark:bg-[#111A2E] border border-[#FDE68A] rounded-xl p-4 hover:border-[#F59E0B] hover:shadow-sm transition-all flex items-start justify-between gap-4 group">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-[#0F172A] dark:text-[#E5EAF3] text-sm group-hover:text-[#1D4ED8] transition-colors">{s.serviceName}</h3>
                      <p className="text-xs text-[#475569] mt-0.5">{s.authority}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <SchemeStatusBadge
                        schemeType={s.schemeType}
                        applicationOpenDate={s.applicationOpenDate}
                        applicationCloseDate={s.applicationCloseDate}
                      />
                      {days !== null && days >= 0 && (
                        <p className="text-xs text-[#B45309] font-semibold mt-1">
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
          <div className="mb-8">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-[#B91C1C]">🔥</span>
                <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#E5EAF3]">Job Deadlines This Week</h2>
                <span className="text-xs bg-[#FEE2E2] text-[#B91C1C] px-2 py-0.5 rounded-full">{urgentJobs.length} closing soon</span>
              </div>
              <Link to="/jobs" className="text-xs text-[#1D4ED8] hover:underline">View all →</Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {urgentJobs.slice(0, 4).map(job => {
                const daysLeft = job.applicationCloseDate
                  ? Math.ceil((new Date(job.applicationCloseDate).getTime() - Date.now()) / 86400000)
                  : null
                return (
                  <Link key={job.jobCode} to={`/jobs/${job.jobCode}`}
                    className="bg-white dark:bg-[#111A2E] border border-[#FEE2E2] rounded-xl p-4 hover:border-[#FCA5A5] hover:shadow-sm transition-all group">
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-sm text-[#0F172A] dark:text-[#E5EAF3] leading-tight group-hover:text-[#1D4ED8] transition-colors">{job.jobTitle}</h3>
                        <p className="text-xs text-[#1D4ED8] font-medium mt-0.5">{job.organization}</p>
                        {job.vacancies != null && (
                          <p className="text-xs text-[#475569] mt-1">👥 {job.vacancies.toLocaleString('en-IN')} vacancies</p>
                        )}
                      </div>
                      <span className={`text-xs font-bold px-2 py-1 rounded-full shrink-0 ${
                        daysLeft === 0 ? 'bg-[#B91C1C] text-white' : 'bg-[#FEE2E2] text-[#B91C1C]'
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
          <p className="text-xs font-semibold text-[#475569] uppercase tracking-wider mb-2">Official Portals</p>
          <div className="flex flex-wrap gap-2">
            {PORTALS.map(site => (
              <a key={site.url} href={site.url} target="_blank" rel="noreferrer"
                className="text-xs bg-white dark:bg-[#111A2E] border border-[#E2E8F0] dark:border-[#22304A] text-[#1D4ED8] px-3 py-1.5 rounded-full hover:border-[#1D4ED8] hover:shadow-sm transition-all">
                ↗ {site.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
