import { useState, useEffect, type FormEvent } from 'react'
import { api, ApiError } from '../api/client'
import { authApi, type SessionDto } from '../api/auth'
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
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ fullName: '', phone: '', state: '', category: '', annualIncome: '', occupation: '' })
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')
  const [saveError, setSaveError] = useState('')

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false })
  const [pwSaving, setPwSaving] = useState(false)
  const [pwMsg, setPwMsg] = useState('')
  const [pwError, setPwError] = useState('')

  const [sessions, setSessions] = useState<SessionDto[]>([])
  const [sessionsLoading, setSessionsLoading] = useState(false)
  const [sessionsError, setSessionsError] = useState('')
  const [revokingId, setRevokingId] = useState<string | null>(null)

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

  return (
    <div className="min-h-screen bg-[#F5F3FF] dark:bg-zinc-950">
      <Navbar />

      {/* Hero header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-violet-900 to-indigo-900 text-white">
        <div className="dot-grid absolute inset-0 opacity-30" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="max-w-3xl mx-auto px-4 py-8 relative flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-400 to-violet-400 flex items-center justify-center text-xl font-bold shrink-0 shadow-brand">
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

        {/* Profile form */}
        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-2xl border border-white/60 dark:border-white/10 shadow-card">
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

        {/* Account details */}
        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-2xl border border-white/60 dark:border-white/10 shadow-card">
          <div className="px-6 py-4 border-b border-indigo-100/60 dark:border-zinc-800">
            <h2 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Account Details</h2>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Email', value: profile.email },
              { label: 'Role', value: profile.roles[0] || 'CITIZEN' },
              { label: 'User ID', value: profile.id.slice(-8).toUpperCase() },
            ].map(item => (
              <div key={item.label} className="bg-indigo-50/60 dark:bg-indigo-950/20 rounded-xl px-4 py-3">
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">{item.label}</p>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 break-all">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Active Sessions */}
        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-2xl border border-white/60 dark:border-white/10 shadow-card">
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

        {/* Change password */}
        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-2xl border border-white/60 dark:border-white/10 shadow-card">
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
