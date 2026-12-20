import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { jobsApi, type GovernmentJob } from '../api/jobs'
import Navbar from '../components/Navbar'
import SchemeStatusBadge from '../components/SchemeStatusBadge'

function formatDate(iso?: string) {
  if (!iso) return 'Not announced'
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
}

function isClosed(closeDate?: string) {
  return !!closeDate && new Date(closeDate).getTime() < Date.now()
}

export default function JobDetail() {
  const { jobCode } = useParams<{ jobCode: string }>()
  const [job, setJob] = useState<GovernmentJob | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!jobCode) return
    jobsApi.get(jobCode).then(setJob).catch(e => setError(e.message))
  }, [jobCode])

  if (error) return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220]">
      <Navbar />
      <div className="max-w-3xl mx-auto p-8 text-[#B91C1C]">{error}</div>
    </div>
  )
  if (!job) return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220]">
      <Navbar />
      <div className="max-w-3xl mx-auto p-8 text-[#475569]">Loading…</div>
    </div>
  )

  const daysLeft = job.applicationCloseDate
    ? Math.ceil((new Date(job.applicationCloseDate).getTime() - Date.now()) / 86400000)
    : null
  const isUrgent = daysLeft !== null && daysLeft >= 0 && daysLeft <= 7

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1220]">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-4">
        <Link to="/jobs" className="text-[#1D4ED8] hover:underline text-sm mb-5 inline-flex items-center gap-1">
          ← Back to jobs
        </Link>

        <div className="bg-white dark:bg-[#111A2E] rounded-2xl shadow-sm border border-[#E2E8F0] dark:border-[#22304A] overflow-hidden">
          <div className="bg-gradient-to-r from-[#1E3A8A] to-[#1D4ED8] text-white p-6">
            <div className="flex items-start gap-4">
              <div className="text-4xl">🏛️</div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  {job.category && (
                    <span className="text-xs bg-white/20 px-2 py-1 rounded-full text-blue-100">{job.category}</span>
                  )}
                  {job.jobType && (
                    <span className="text-xs bg-white/20 px-2 py-1 rounded-full text-blue-100">{job.jobType}</span>
                  )}
                </div>
                <h1 className="text-xl font-bold leading-tight">{job.jobTitle}</h1>
                <p className="text-blue-200 text-sm mt-1">{job.organization} · {job.department}</p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className={`rounded-xl p-4 flex items-center justify-between gap-3 ${
              isUrgent ? 'bg-[#FEE2E2] border border-[#FCA5A5]' : 'bg-[#DBEAFE] border border-[#BFDBFE]'
            }`}>
              <div>
                <p className="font-semibold text-sm text-[#0F172A]">Application Status</p>
                {job.applicationCloseDate && daysLeft !== null && daysLeft >= 0 && (
                  <p className="text-xs text-[#475569] mt-0.5">
                    Last date: {formatDate(job.applicationCloseDate)}
                    {daysLeft <= 30 ? ` (${daysLeft} day${daysLeft === 1 ? '' : 's'} remaining)` : ''}
                  </p>
                )}
              </div>
              <SchemeStatusBadge
                applicationOpenDate={job.applicationOpenDate}
                applicationCloseDate={job.applicationCloseDate}
                size="md"
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: 'Vacancies', value: job.vacancies != null ? job.vacancies.toLocaleString('en-IN') : '—', icon: '👥' },
                { label: 'Age Limit', value: job.minAge != null && job.maxAge != null ? `${job.minAge}–${job.maxAge} yrs` : '—', icon: '🎂' },
                { label: 'Job Type', value: job.jobType ?? '—', icon: '📋' },
                { label: 'Salary', value: job.salary ?? '—', icon: '💰' },
              ].map(stat => (
                <div key={stat.label} className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3 text-center">
                  <div className="text-xl mb-1">{stat.icon}</div>
                  <div className="font-semibold text-sm text-[#0F172A] leading-tight">{stat.value}</div>
                  <div className="text-xs text-[#475569] mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>

            {job.qualifications && job.qualifications.length > 0 && (
              <section>
                <h2 className="font-semibold text-[#0F172A] dark:text-[#E5EAF3] mb-3 flex items-center gap-2">
                  <span>🎓</span> Required Qualifications
                </h2>
                <ul className="space-y-2">
                  {job.qualifications.map((q, i) => (
                    <li key={i} className="flex items-start gap-3 bg-[#DBEAFE] rounded-lg px-4 py-2.5">
                      <span className="text-[#1D4ED8] mt-0.5 shrink-0">✓</span>
                      <span className="text-sm text-[#475569]">{q}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section>
              <h2 className="font-semibold text-[#0F172A] dark:text-[#E5EAF3] mb-3 flex items-center gap-2">
                <span>📅</span> Important Dates
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  { label: 'Application Opens', value: formatDate(job.applicationOpenDate), urgent: false },
                  { label: 'Last Date to Apply', value: formatDate(job.applicationCloseDate), urgent: isUrgent },
                  { label: 'Exam Date', value: formatDate(job.examDate), urgent: false },
                ].map(d => (
                  <div key={d.label} className={`rounded-xl p-3 ${d.urgent ? 'bg-[#FEE2E2] border border-[#FCA5A5]' : 'bg-[#F1F5F9] border border-[#E2E8F0]'}`}>
                    <p className="text-xs text-[#475569] mb-1">{d.label}</p>
                    <p className={`font-semibold text-sm ${d.urgent ? 'text-[#B91C1C]' : 'text-[#0F172A]'}`}>{d.value}</p>
                  </div>
                ))}
              </div>
            </section>

            <div className="flex gap-3 pt-2">
              {isClosed(job.applicationCloseDate) ? (
                <div className="flex-1 bg-[#F1F5F9] text-[#94A3B8] px-5 py-3 rounded-xl font-medium text-sm text-center border border-[#E2E8F0]">
                  Applications Closed
                </div>
              ) : (
                <a href={job.applyUrl || job.officialUrl} target="_blank" rel="noreferrer"
                  className="flex-1 bg-[#0F766E] text-white px-5 py-3 rounded-xl hover:bg-teal-700 font-medium text-sm text-center transition-colors">
                  Apply Now ↗
                </a>
              )}
              <a href={job.officialUrl} target="_blank" rel="noreferrer"
                className="bg-[#1D4ED8] text-white px-5 py-3 rounded-xl hover:bg-blue-800 font-medium text-sm transition-colors">
                Official Portal
              </a>
            </div>

            <p className="text-xs text-[#475569] border-t border-[#E2E8F0] pt-4">
              AI-generated listing. Always verify all details — vacancy count, salary, eligibility, and deadlines — at the official portal before applying.{' '}
              <a href={job.officialUrl} target="_blank" rel="noreferrer" className="text-[#1D4ED8] hover:underline">
                {job.officialUrl}
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
