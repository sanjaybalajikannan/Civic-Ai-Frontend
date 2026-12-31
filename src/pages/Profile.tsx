import { useState, useEffect, useRef, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { api, ApiError, BASE_URL } from '../api/client'
import { authApi, type SessionDto } from '../api/auth'
import { applicationsApi } from '../api/applications'


interface UserProfile {
  id: string
  email: string
  fullName: string | null
  phone: string | null
  state: string | null
  category: string | null
  annualIncome: number | null
  occupation: string | null
  gender: string | null
  profilePhotoUrl: string | null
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
  const [form, setForm] = useState({ fullName: '', phone: '', state: '', category: '', annualIncome: '', occupation: '', gender: '' })
  const [saving,   setSaving]   = useState(false)
  const [saveMsg,  setSaveMsg]  = useState('')
  const [saveError,setSaveError]= useState('')

  const [photoUploading, setPhotoUploading] = useState(false)
  const [photoError,     setPhotoError]     = useState('')
  const [photoKey,       setPhotoKey]       = useState(0)
  const photoInputRef = useRef<HTMLInputElement>(null)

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
        gender: data.gender ?? '',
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

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) { setPhotoError('Image must be under 2 MB'); return }
    if (!file.type.startsWith('image/')) { setPhotoError('Only image files are allowed'); return }
    setPhotoUploading(true)
    setPhotoError('')
    try {
      const fd = new FormData()
      fd.append('photo', file)
      const updated = await api.postForm<UserProfile>('/api/v1/profile/photo', fd)
      setProfile(updated)
      setPhotoKey(k => k + 1)
    } catch (err) {
      setPhotoError(err instanceof ApiError ? err.message : 'Upload failed')
    } finally {
      setPhotoUploading(false)
      if (photoInputRef.current) photoInputRef.current.value = ''
    }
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
        gender: form.gender || null,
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

  const inputCls = 'w-full bg-zinc-900 border border-zinc-800 focus:border-indigo-500 text-white placeholder-zinc-600 rounded-xl px-4 py-3 text-sm outline-none transition-all'
  const labelCls = 'text-xs uppercase tracking-[0.15em] text-zinc-500 font-semibold mb-2 block'

  if (loading) {
    return (
      <div className="min-h-full bg-zinc-950 flex items-center justify-center py-24">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-500/40 border-t-indigo-500 rounded-full animate-spin" />
          <p className="text-zinc-500 text-sm">Loading profile…</p>
        </div>
      </div>
    )
  }

  if (!profile) return (
    <div className="min-h-full bg-zinc-950 flex items-center justify-center py-24">
      <div className="text-center">
        <p className="text-rose-400 mb-3 text-sm">Could not load profile. Please try again.</p>
        <button onClick={() => window.location.reload()} className="text-indigo-400 underline text-sm">Reload</button>
      </div>
    </div>
  )

  // Profile completeness
  const profileFields = [
    { label: 'Full Name',  done: !!profile.fullName },
    { label: 'Phone',      done: !!profile.phone },
    { label: 'State',      done: !!profile.state },
    { label: 'Category',   done: !!profile.category },
    { label: 'Income',     done: profile.annualIncome != null },
    { label: 'Occupation', done: !!profile.occupation },
  ]
  const profilePct = Math.round(profileFields.filter(f => f.done).length / profileFields.length * 100)

  // Eligibility hints
  const eligibilityHints: { label: string; color: string }[] = [
    ...(['SC', 'ST'].includes(profile.category ?? '') ? [{ label: 'SC/ST reservation benefits', color: 'from-blue-500 to-cyan-500' }] : []),
    ...(profile.category === 'OBC' ? [{ label: 'OBC reservation benefits', color: 'from-indigo-500 to-violet-500' }] : []),
    ...(profile.annualIncome != null && profile.annualIncome < 300000 ? [{ label: 'BPL / low-income schemes', color: 'from-rose-500 to-pink-500' }] : []),
    ...(profile.occupation === 'Student' ? [{ label: 'Student scholarships', color: 'from-emerald-500 to-teal-500' }] : []),
    ...(profile.occupation === 'Farmer' ? [{ label: 'Farmer / agriculture programs', color: 'from-green-600 to-emerald-500' }] : []),
    ...(profile.state ? [{ label: `${profile.state} state schemes`, color: 'from-amber-500 to-orange-500' }] : []),
  ]

  return (
    <div className="min-h-full bg-zinc-950">

      {/* Hero */}
      <div className="relative overflow-hidden px-6 pt-10 pb-8">
        <div className="absolute -top-10 left-1/4 w-80 h-80 bg-violet-600/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-20 right-1/4 w-56 h-56 bg-indigo-600/8 rounded-full blur-3xl pointer-events-none" />
        <div className="relative">
          <p className="text-xs uppercase tracking-[0.2em] text-indigo-400 font-semibold mb-2">ACCOUNT</p>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-b from-white to-zinc-400 bg-clip-text text-transparent">
            My Profile
          </h1>
          <p className="text-zinc-500 text-base mt-2">Manage your personal information and preferences</p>
        </div>
      </div>

      {/* Main grid */}
      <div className="px-6 pb-10 grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* LEFT: Profile card */}
        <div className="lg:col-span-1 space-y-5">

          {/* Avatar card */}
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-6 text-center">
            {/* Avatar with upload */}
            <div className="relative w-24 h-24 mx-auto mb-4 group">
              <div className="w-full h-full rounded-2xl overflow-hidden bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
                {profile.profilePhotoUrl ? (
                  <img
                    key={photoKey}
                    src={`${BASE_URL}${profile.profilePhotoUrl}`}
                    alt="Profile"
                    className="w-full h-full object-cover"
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                  />
                ) : (
                  <span className="text-white text-3xl font-black">{getInitials(profile.fullName, profile.email)}</span>
                )}
              </div>
              {/* Upload overlay */}
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                disabled={photoUploading}
                className="absolute inset-0 rounded-2xl bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer disabled:cursor-wait"
              >
                {photoUploading
                  ? <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>
                }
              </button>
              <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
            </div>

            <h2 className="text-xl font-black text-white">{profile.fullName || profile.email}</h2>
            <p className="text-sm text-zinc-500 mt-1">{profile.email}</p>

            {photoError && <p className="text-xs text-rose-400 mt-2">{photoError}</p>}
            {!photoError && <p className="text-xs text-zinc-700 mt-1">Hover to change photo</p>}

            {/* Role badge */}
            <div className="mt-4 flex justify-center gap-2 flex-wrap">
              <span className="bg-indigo-500/15 text-indigo-400 border border-indigo-500/20 text-xs px-3 py-1.5 rounded-lg font-semibold uppercase tracking-wide">
                {profile.roles[0] || 'CITIZEN'}
              </span>
              <span className={`text-xs px-3 py-1.5 rounded-lg font-semibold ${profile.active ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/15 text-rose-400 border border-rose-500/20'}`}>
                {profile.active ? 'Active' : 'Inactive'}
              </span>
            </div>

            {/* Profile completeness */}
            <div className="mt-6 text-left">
              <div className="flex justify-between mb-2">
                <span className="text-xs text-zinc-500">Profile Complete</span>
                <span className={`text-xs font-bold ${profilePct === 100 ? 'text-emerald-400' : profilePct >= 60 ? 'text-amber-400' : 'text-rose-400'}`}>{profilePct}%</span>
              </div>
              <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    profilePct === 100 ? 'bg-gradient-to-r from-emerald-500 to-teal-500' :
                    profilePct >= 60 ? 'bg-gradient-to-r from-amber-500 to-orange-400' :
                    'bg-gradient-to-r from-rose-500 to-red-500'
                  }`}
                  style={{ width: `${profilePct}%` }}
                />
              </div>
              {profilePct < 100 && (
                <div className="mt-3 grid grid-cols-2 gap-1.5">
                  {profileFields.map(field => (
                    <div key={field.label} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium ${
                      field.done
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-zinc-800 text-zinc-500'
                    }`}>
                      {field.done
                        ? <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                        : <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/></svg>
                      }
                      {field.label}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* App stats card */}
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white">Applications</h3>
              <Link to="/applications" className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors flex items-center gap-1">
                View all
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Total',    value: appStats?.total,    color: 'text-white',       bg: 'bg-zinc-800' },
                { label: 'Approved', value: appStats?.approved, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                { label: 'Pending',  value: appStats?.pending,  color: 'text-amber-400',   bg: 'bg-amber-500/10' },
                { label: 'Rejected', value: appStats?.rejected, color: 'text-rose-400',    bg: 'bg-rose-500/10' },
              ].map(stat => (
                <div key={stat.label} className={`${stat.bg} rounded-xl p-3 text-center`}>
                  <div className={`text-2xl font-black ${stat.color} leading-none mb-0.5`}>
                    {stat.value ?? <span className="inline-block w-8 h-6 bg-zinc-700 rounded animate-pulse" />}
                  </div>
                  <div className="text-xs text-zinc-500 font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Eligibility hints */}
          {eligibilityHints.length > 0 && (
            <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-white mb-3">Eligibility Snapshot</h3>
              <div className="flex flex-wrap gap-2 mb-4">
                {eligibilityHints.map(hint => (
                  <span key={hint.label}
                    className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg text-white bg-gradient-to-r ${hint.color}`}>
                    <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                    {hint.label}
                  </span>
                ))}
              </div>
              <Link to="/ai" className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
                Ask AI for detailed analysis
              </Link>
            </div>
          )}

          {/* Account details card */}
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white mb-4">Account Details</h3>
            <div className="space-y-3">
              {[
                { label: 'Email',   value: profile.email },
                { label: 'Role',    value: profile.roles[0] || 'CITIZEN' },
                { label: 'User ID', value: profile.id.slice(-8).toUpperCase() },
                { label: 'Joined',  value: new Date(profile.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) },
              ].map(item => (
                <div key={item.label}>
                  <p className="text-xs uppercase tracking-wider text-zinc-600 mb-0.5">{item.label}</p>
                  <p className="text-sm font-medium text-zinc-300 break-all">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: Forms */}
        <div className="lg:col-span-2 space-y-5">

          {/* Personal Information */}
          <div id="personal-info" className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl">
            <div className="px-6 py-5 border-b border-zinc-800">
              <h2 className="text-lg font-bold text-white">Personal Information</h2>
              <p className="text-xs text-zinc-500 mt-0.5">Update your profile details to improve AI recommendations</p>
            </div>
            <form onSubmit={saveProfile} className="p-6 space-y-5">
              {saveMsg && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  {saveMsg}
                </div>
              )}
              {saveError && (
                <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/></svg>
                  {saveError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className={labelCls}>Full Name <span className="text-rose-500">*</span></label>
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
                <div className="sm:col-span-2">
                  <label className={labelCls}>Gender <span className="text-zinc-600 normal-case tracking-normal font-normal">(used for scheme eligibility)</span></label>
                  <select value={form.gender} onChange={setF('gender')} className={inputCls}>
                    <option value="">Select gender</option>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other / Prefer not to say</option>
                  </select>
                </div>
              </div>

              <div className="pt-1">
                <button type="submit" disabled={saving}
                  className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold rounded-xl px-5 py-2.5 text-sm transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-60 flex items-center gap-2">
                  {saving
                    ? <><div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Saving…</>
                    : <>Save Changes <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg></>
                  }
                </button>
              </div>
            </form>
          </div>

          {/* Active Sessions */}
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl">
            <div className="px-6 py-5 border-b border-zinc-800 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">Active Sessions</h2>
                <p className="text-xs text-zinc-500 mt-0.5">Devices currently signed in to your account</p>
              </div>
              {sessions.length > 1 && (
                <button onClick={revokeAll}
                  className="text-xs text-rose-400 hover:text-rose-300 font-medium transition-colors">
                  Sign out all other devices
                </button>
              )}
            </div>
            <div className="p-6">
              {sessionsError && (
                <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm rounded-xl px-4 py-3 mb-4">{sessionsError}</div>
              )}
              {sessionsLoading ? (
                <p className="text-sm text-zinc-600">Loading sessions…</p>
              ) : sessions.length === 0 ? (
                <p className="text-sm text-zinc-600">No active sessions found.</p>
              ) : (
                <ul className="space-y-3">
                  {sessions.map(s => (
                    <li key={s.id} className="flex items-start justify-between gap-4 p-4 rounded-xl bg-zinc-800/50 border border-zinc-800">
                      <div className="flex gap-3 items-start min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-indigo-500/15 flex items-center justify-center text-indigo-400 shrink-0">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium text-zinc-200">{s.deviceName || 'Unknown Device'}</span>
                            {s.current && (
                              <span className="text-xs bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-lg font-medium">This device</span>
                            )}
                          </div>
                          <p className="text-xs text-zinc-500 mt-0.5">{s.ipAddress || 'Unknown IP'}</p>
                          <p className="text-xs text-zinc-600 mt-0.5">
                            Last active {new Date(s.lastUsedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                          </p>
                        </div>
                      </div>
                      {!s.current && (
                        <button onClick={() => revokeSession(s.id)} disabled={revokingId === s.id}
                          className="text-xs text-rose-400 hover:text-rose-300 shrink-0 disabled:opacity-50 font-medium transition-colors">
                          {revokingId === s.id ? 'Revoking…' : 'Revoke'}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Change Password */}
          <div className="bg-zinc-900/60 backdrop-blur-xl border border-zinc-800 rounded-2xl">
            <div className="px-6 py-5 border-b border-zinc-800">
              <h2 className="text-lg font-bold text-white">Change Password</h2>
              <p className="text-xs text-zinc-500 mt-0.5">Use a strong password of at least 8 characters</p>
            </div>
            <form onSubmit={changePassword} className="p-6 space-y-5">
              {pwMsg && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  {pwMsg}
                </div>
              )}
              {pwError && (
                <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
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
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-indigo-400 p-1 transition-colors">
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
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold rounded-xl px-5 py-2.5 shadow-lg shadow-emerald-500/20 transition-all text-sm flex items-center gap-2 disabled:opacity-60">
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
    </div>
  )
}
