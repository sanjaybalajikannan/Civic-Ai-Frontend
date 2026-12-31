import { useState, useEffect, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import { authApi, type SessionDto } from '../api/auth'
import { applicationsApi } from '../api/applications'
import Navbar from '../components/Navbar'

interface UserProfile {
  id: string
  email: string
  fullName: string | null
  phone: string | null
  state: string | null
  category: string | null
  annualIncome: number | null
  occupation: string | null
  active: boolean
  roles: string[]
  createdAt: string
}

const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat',
  'Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh',
  'Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab',
  'Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand',
  'West Bengal','Andaman & Nicobar Islands','Chandigarh','Dadra & Nagar Haveli',
  'Daman & Diu','Delhi','Jammu & Kashmir','Ladakh','Lakshadweep','Puducherry',
]

const OCCUPATIONS = ['Student','Salaried Employee','Self-Employed','Farmer','Daily Wage Worker','Unemployed','Retired','Business Owner','Professional (Doctor/Lawyer/CA)','Other']

function getInitials(name: string | null, email: string): string {
  if (name) {
    const parts = name.trim().split(' ')
    return parts.length >= 2
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : parts[0].slice(0, 2).toUpperCase()
  }
  return email.slice(0, 2).toUpperCase()
}

export default function Profile() {
  const [profile,  setProfile]  = useState<UserProfile | null>(null)
  const [loading,  setLoading]  = useState(true)
  const [form, setForm] = useState({ fullName: '', phone: '', state: '', category: '', annualIncome: '', occupation: '' })
  const [saving,   setSaving]   = useState(false)
  const [saveMsg,  setSaveMsg]  = useState('')
  const [saveError,setSaveError]= useState('')

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false })
  const [pwSaving, setPwSaving] = useState(false)
  const [pwMsg,    setPwMsg]    = useState('')
  const [pwError,  setPwError]  = useState('')

  const [sessions,       setSessions]       = useState<SessionDto[]>([])
  const [sessionsLoading,setSessionsLoading]= useState(false)
  const [sessionsError,  setSessionsError]  = useState('')
  const [revokingId,     setRevokingId]     = useState<string | null>(null)

  const [appStats, setAppStats] = useState<{ total: number; approved: number; pending: number; rejected: number } | null>(null)

  useEffect(() => {
    api.get<UserProfile>('/api/v1/auth/me').then(data => {
      setProfile(data)
      setForm({
        fullName: data.fullName ?? '',
        phone: data.phone ?? '',
        state: data.state ?? '',
        category: data.category ?? '',
        annualIncome: data.annualIncome != null ? String(data.annualIncome) : '',
        occupation: data.occupation ?? '',
      })
    }).catch(() => {}).finally(() => setLoading(false))
    loadSessions()
    applicationsApi.list(0).then(p => {
      const apps = p.content
      setAppStats({
        total:    p.totalElements,
        approved: apps.filter(a => a.status === 'APPROVED').length,
        pending:  apps.filter(a => a.status === 'SUBMITTED' || a.status === 'UNDER_REVIEW' || a.status === 'DRAFT').length,
        rejected: apps.filter(a => a.status === 'REJECTED').length,
      })
    }).catch(() => {})
  }, [])

  function loadSessions() {
    setSessionsLoading(true)
    setSessionsError('')
    authApi.listSessions()
      .then(setSessions)
      .catch(() => setSessionsError('Could not load sessions'))
      .finally(() => setSessionsLoading(false))
  }

  async function revokeSession(id: string) {
    setRevokingId(id)
    try {
      await authApi.revokeSession(id)
      setSessions(s => s.filter(s => s.id !== id))
    } catch {
      setSessionsError('Failed to revoke session')
    } finally {
      setRevokingId(null)
    }
  }

  async function revokeAll() {
    if (!confirm('Sign out of all other devices?')) return
    try {
      await authApi.revokeAllSessions()
      loadSessions()
    } catch {
      setSessionsError('Failed to sign out all sessions')
    }
  }

  function setF(field: string) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [field]: e.target.value }))
  }

  async function saveProfile(e: FormEvent) {
    e.preventDefault()
    setSaving(true); setSaveMsg(''); setSaveError('')
    try {
      const updated = await api.put<UserProfile>('/api/v1/auth/profile', {
        fullName: form.fullName,
        phone: form.phone || null,
        state: form.state || null,
        category: form.category || null,
        annualIncome: form.annualIncome ? Number(form.annualIncome) : null,
        occupation: form.occupation || null,
      })
      setProfile(updated)
      setSaveMsg('Profile updated successfully')
      setTimeout(() => setSaveMsg(''), 3000)
    } catch (err) {
      setSaveError(err instanceof ApiError ? err.message : 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  async function changePassword(e: FormEvent) {
    e.preventDefault()
    if (pwForm.newPassword !== pwForm.confirmPassword) { setPwError('New passwords do not match'); return }
    if (pwForm.newPassword.length < 8) { setPwError('New password must be at least 8 characters'); return }
    setPwSaving(true); setPwMsg(''); setPwError('')
    try {
      await api.put('/api/v1/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      })
      setPwMsg('Password changed successfully')
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setTimeout(() => setPwMsg(''), 3000)
    } catch (err) {
      setPwError(err instanceof ApiError ? err.message : 'Failed to change password')
    } finally {
      setPwSaving(false)
    }
  }

  const inputCls = 'w-full bg-white dark:bg-zinc-900 border border-indigo-100 dark:border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all shadow-sm'
  const labelCls = 'block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5'

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
        <Navbar />
        <div className="flex items-center justify-center py-24 text-zinc-500">Loading profile…</div>
      </div>
    )
  }

  if (!profile) return (
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
      <Navbar />
      <div className="flex items-center justify-center py-24">
        <div className="text-center">
          <p className="text-red-600 mb-3 text-sm">Could not load profile. Please try again.</p>
          <button onClick={() => window.location.reload()} className="text-indigo-600 underline text-sm">Reload</button>
        </div>
      </div>
    </div>
  )

  // ── Profile completeness ──────────────────────────────────────────────
  const profileFields = [
    { label: 'Full Name',  done: !!profile.fullName },
    { label: 'Phone',      done: !!profile.phone },
    { label: 'State',      done: !!profile.state },
    { label: 'Category',   done: !!profile.category },
    { label: 'Income',     done: profile.annualIncome != null },
    { label: 'Occupation', done: !!profile.occupation },
  ]
  const profilePct = Math.round(profileFields.filter(f => f.done).length / profileFields.length * 100)

  // ── Eligibility hints ────────────────────────────────────────────────
  const eligibilityHints: { label: string; color: string }[] = [
    ...(['SC', 'ST'].includes(profile.category ?? '') ? [{ label: 'SC/ST reservation benefits', color: 'from-blue-500 to-cyan-500' }] : []),
    ...(profile.category === 'OBC' ? [{ label: 'OBC reservation benefits', color: 'from-indigo-500 to-violet-500' }] : []),
    ...(profile.annualIncome != null && profile.annualIncome < 300000 ? [{ label: 'BPL / low-income schemes', color: 'from-rose-500 to-pink-500' }] : []),
    ...(profile.occupation === 'Student' ? [{ label: 'Student scholarships', color: 'from-emerald-500 to-teal-500' }] : []),
    ...(profile.occupation === 'Farmer' ? [{ label: 'Farmer / agriculture programs', color: 'from-green-600 to-emerald-500' }] : []),
    ...(profile.state ? [{ label: `${profile.state} state schemes`, color: 'from-amber-500 to-orange-500' }] : []),
  ]

  return (
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
      <Navbar />

      {/* ── Hero header ──────────────────────────────────────────────── */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-violet-900 to-indigo-900 text-white">
        <div className="dot-grid absolute inset-0 opacity-30" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="max-w-3xl mx-auto px-4 py-8 relative flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-400 to-violet-400 flex items-center justify-center text-xl font-bold shrink-0 shadow-lg">
            {getInitials(profile.fullName, profile.email)}
          </div>
          <div>
            <h1 className="text-xl font-bold">{profile.fullName || profile.email}</h1>
            <p className="text-indigo-300 text-sm">{profile.email}</p>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="text-xs bg-white/10 border border-white/15 px-2.5 py-0.5 rounded-full backdrop-blur-sm">{profile.roles[0] || 'CITIZEN'}</span>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${profile.active ? 'bg-emerald-500/20 border border-emerald-400/30 text-emerald-300' : 'bg-red-500/20 border border-red-400/30 text-red-300'}`}>
                {profile.active ? 'Active' : 'Inactive'}
              </span>
              <span className="text-xs text-indigo-300">
                Joined {new Date(profile.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">

        {/* ── Profile Completeness ─────────────────────────────────── */}
        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-2xl border border-white/60 dark:border-white/10 overflow-hidden">
          <div className="px-6 py-4 border-b border-indigo-100/60 dark:border-zinc-800 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Profile Completeness</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">A complete profile improves AI recommendations</p>
            </div>
            <span className={`text-lg font-bold ${profilePct === 100 ? 'text-emerald-600' : profilePct >= 60 ? 'text-amber-500' : 'text-rose-500'}`}>{profilePct}%</span>
          </div>
          <div className="px-6 py-4">
            {profilePct === 100 ? (
              <div className="flex items-center gap-2 mb-4">
                <div className="w-full h-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-full overflow-hidden">
                  <div className="h-full w-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full" />
                </div>
              </div>
            ) : (
              <div className="w-full h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full mb-4 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${profilePct >= 60 ? 'bg-gradient-to-r from-amber-500 to-orange-400' : 'bg-gradient-to-r from-rose-500 to-red-500'}`}
                  style={{ width: `${profilePct}%` }}
                />
              </div>
            )}
            {profilePct === 100 ? (
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-sm font-medium">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                Profile complete! You'll get the best AI recommendations.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {profileFields.map(field => (
                  <div key={field.label}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border ${
                      field.done
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400'
                        : 'bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-500 dark:text-zinc-400'
                    }`}>
                    {field.done
                      ? <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                      : <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/></svg>}
                    {field.label}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Application Stats ────────────────────────────────────── */}
        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-2xl border border-white/60 dark:border-white/10 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Application Summary</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Your scheme application history</p>
            </div>
            <Link to="/applications" className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-medium">
              View all
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total',    value: appStats?.total,    grad: 'from-indigo-600 to-violet-600',   bg: 'bg-indigo-50 dark:bg-indigo-950/30',  text: 'text-indigo-700 dark:text-indigo-300' },
              { label: 'Approved', value: appStats?.approved, grad: 'from-emerald-600 to-teal-600',    bg: 'bg-emerald-50 dark:bg-emerald-950/30', text: 'text-emerald-700 dark:text-emerald-300' },
              { label: 'Pending',  value: appStats?.pending,  grad: 'from-amber-500 to-orange-500',    bg: 'bg-amber-50 dark:bg-amber-950/30',    text: 'text-amber-700 dark:text-amber-300' },
              { label: 'Rejected', value: appStats?.rejected, grad: 'from-rose-500 to-red-600',        bg: 'bg-rose-50 dark:bg-rose-950/30',      text: 'text-rose-700 dark:text-rose-300' },
            ].map(stat => (
              <div key={stat.label} className={`${stat.bg} rounded-xl p-3 text-center`}>
                <div className={`text-2xl font-bold ${stat.text} leading-none mb-0.5`}>
                  {stat.value ?? <span className="inline-block w-8 h-6 bg-zinc-200 dark:bg-zinc-700 rounded animate-pulse" />}
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Eligibility Snapshot ─────────────────────────────────── */}
        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-2xl border border-white/60 dark:border-white/10 p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 rounded-lg bg-violet-100 dark:bg-violet-900/40 flex items-center justify-center">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="2.5"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </div>
            <div>
              <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Eligibility Snapshot</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Based on your profile details</p>
            </div>
          </div>
          {eligibilityHints.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xs">
                Complete your profile details to see which scheme categories you may qualify for.
              </p>
              <Link to="/profile#personal-info" className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-medium flex items-center gap-1">
                Update profile
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </Link>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap gap-2 mb-4">
                {eligibilityHints.map(hint => (
                  <span key={hint.label}
                    className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full text-white bg-gradient-to-r ${hint.color} shadow-sm`}>
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                    {hint.label}
                  </span>
                ))}
              </div>
              <Link to="/ai"
                className="flex items-center gap-2 text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
                Ask AI Advisor for detailed eligibility analysis
              </Link>
            </>
          )}
        </div>

        {/* ── Personal Information form ─────────────────────────────── */}
        <div id="personal-info" className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-2xl border border-white/60 dark:border-white/10">
          <div className="px-6 py-4 border-b border-indigo-100/60 dark:border-zinc-800">
            <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Personal Information</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Update your profile details</p>
          </div>
          <form onSubmit={saveProfile} className="p-6 space-y-4">
            {saveMsg && (
              <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                {saveMsg}
              </div>
            )}
            {saveError && (
              <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/></svg>
                {saveError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Full Name <span className="text-red-500">*</span></label>
                <input type="text" required value={form.fullName} onChange={setF('fullName')} placeholder="As per Aadhaar" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Mobile Number</label>
                <input type="tel" value={form.phone} onChange={setF('phone')} placeholder="+91 XXXXX XXXXX" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>State / UT</label>
                <select value={form.state} onChange={setF('state')} className={inputCls}>
                  <option value="">Select state</option>
                  {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Category</label>
                <select value={form.category} onChange={setF('category')} className={inputCls}>
                  <option value="">Select category</option>
                  <option value="GENERAL">General</option>
                  <option value="OBC">OBC</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                  <option value="EWS">EWS</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>Occupation</label>
                <select value={form.occupation} onChange={setF('occupation')} className={inputCls}>
                  <option value="">Select occupation</option>
                  {OCCUPATIONS.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Annual Income (₹)</label>
                <input type="number" min={0} value={form.annualIncome} onChange={setF('annualIncome')} placeholder="e.g. 250000" className={inputCls} />
              </div>
            </div>

            <div className="pt-1">
              <button type="submit" disabled={saving}
                className="btn-primary text-sm disabled:opacity-60 flex items-center gap-2">
                {saving
                  ? <><div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Saving…</>
                  : <>Save Changes <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg></>
                }
              </button>
            </div>
          </form>
        </div>

        {/* ── Account details ───────────────────────────────────────── */}
        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-2xl border border-white/60 dark:border-white/10">
          <div className="px-6 py-4 border-b border-indigo-100/60 dark:border-zinc-800">
            <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Account Details</h2>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Email',   value: profile.email },
              { label: 'Role',    value: profile.roles[0] || 'CITIZEN' },
              { label: 'User ID', value: profile.id.slice(-8).toUpperCase() },
            ].map(item => (
              <div key={item.label} className="bg-indigo-50/60 dark:bg-indigo-950/20 rounded-xl px-4 py-3">
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">{item.label}</p>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 break-all">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Active Sessions ───────────────────────────────────────── */}
        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-2xl border border-white/60 dark:border-white/10">
          <div className="px-6 py-4 border-b border-indigo-100/60 dark:border-zinc-800 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Active Sessions</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Devices currently signed in to your account</p>
            </div>
            {sessions.length > 1 && (
              <button onClick={revokeAll}
                className="text-xs text-red-600 dark:text-red-400 hover:underline font-medium">
                Sign out all other devices
              </button>
            )}
          </div>
          <div className="p-6">
            {sessionsError && (
              <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm rounded-xl px-4 py-3 mb-4">{sessionsError}</div>
            )}
            {sessionsLoading ? (
              <p className="text-sm text-zinc-500">Loading sessions…</p>
            ) : sessions.length === 0 ? (
              <p className="text-sm text-zinc-500">No active sessions found.</p>
            ) : (
              <ul className="space-y-3">
                {sessions.map(s => (
                  <li key={s.id} className="flex items-start justify-between gap-4 p-4 rounded-xl bg-indigo-50/40 dark:bg-indigo-950/20 border border-indigo-100/60 dark:border-indigo-900/30">
                    <div className="flex gap-3 items-start min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{s.deviceName || 'Unknown Device'}</span>
                          {s.current && (
                            <span className="text-xs bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full font-medium">This device</span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{s.ipAddress || 'Unknown IP'}</p>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          Last active {new Date(s.lastUsedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                        </p>
                      </div>
                    </div>
                    {!s.current && (
                      <button onClick={() => revokeSession(s.id)} disabled={revokingId === s.id}
                        className="text-xs text-red-600 dark:text-red-400 hover:underline shrink-0 disabled:opacity-50 font-medium">
                        {revokingId === s.id ? 'Revoking…' : 'Revoke'}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* ── Change password ───────────────────────────────────────── */}
        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-2xl border border-white/60 dark:border-white/10">
          <div className="px-6 py-4 border-b border-indigo-100/60 dark:border-zinc-800">
            <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Change Password</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Use a strong password of at least 8 characters</p>
          </div>
          <form onSubmit={changePassword} className="p-6 space-y-4">
            {pwMsg && (
              <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                {pwMsg}
              </div>
            )}
            {pwError && (
              <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/></svg>
                {pwError}
              </div>
            )}

            {(['currentPassword', 'newPassword', 'confirmPassword'] as const).map(field => {
              const labels = { currentPassword: 'Current Password', newPassword: 'New Password', confirmPassword: 'Confirm New Password' }
              const showKey = field === 'currentPassword' ? 'current' : field === 'newPassword' ? 'new' : 'confirm'
              return (
                <div key={field}>
                  <label className={labelCls}>{labels[field]}</label>
                  <div className="relative">
                    <input type={showPw[showKey as keyof typeof showPw] ? 'text' : 'password'} required
                      value={pwForm[field]}
                      onChange={e => setPwForm(f => ({ ...f, [field]: e.target.value }))}
                      placeholder="••••••••"
                      className={`${inputCls} pr-11`} />
                    <button type="button"
                      onClick={() => setShowPw(s => ({ ...s, [showKey]: !s[showKey as keyof typeof showPw] }))}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-indigo-600 p-1 transition-colors">
                      {showPw[showKey as keyof typeof showPw]
                        ? <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                        : <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                      }
                    </button>
                  </div>
                </div>
              )
            })}

            <div className="pt-1">
              <button type="submit" disabled={pwSaving}
                className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold rounded-xl px-5 py-2.5 shadow-sm transition-all duration-200 text-sm flex items-center gap-2 disabled:opacity-60">
                {pwSaving
                  ? <><div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Changing…</>
                  : <>Change Password <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg></>
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
