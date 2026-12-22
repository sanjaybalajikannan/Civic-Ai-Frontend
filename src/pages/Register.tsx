import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { AuthResponse } from '../api/auth'

const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat',
  'Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh',
  'Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab',
  'Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand',
  'West Bengal','Andaman & Nicobar Islands','Chandigarh','Dadra & Nagar Haveli',
  'Daman & Diu','Delhi','Jammu & Kashmir','Ladakh','Lakshadweep','Puducherry',
]

const OCCUPATIONS = ['Student','Salaried Employee','Self-Employed','Farmer','Daily Wage Worker','Unemployed','Retired','Business Owner','Professional (Doctor/Lawyer/CA)','Other']

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', phone: '',
    state: '', category: '', annualIncome: '', occupation: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function set(field: string) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [field]: e.target.value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = {
        fullName: form.fullName,
        email: form.email,
        password: form.password,
        phone: form.phone || undefined,
        state: form.state || undefined,
        category: form.category || undefined,
        annualIncome: form.annualIncome ? Number(form.annualIncome) : undefined,
        occupation: form.occupation || undefined,
      }
      const data = await api.post<AuthResponse>('/api/v1/auth/register', payload)
      localStorage.setItem('accessToken', data.accessToken)
      localStorage.setItem('refreshToken', data.refreshToken)
      if (data.sessionId) localStorage.setItem('sessionId', data.sessionId)
      navigate('/onboarding')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const inputCls = 'w-full border border-[#E2E8F0] rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:border-transparent text-sm bg-white text-[#0F172A]'
  const labelCls = 'block text-sm font-medium text-[#0F172A] mb-1.5'

  return (
    <div className="min-h-screen flex">
      <div className="hidden md:flex md:w-5/12 bg-gradient-to-br from-[#1E3A8A] to-[#1D4ED8] flex-col justify-center p-12 text-white">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-[#0F766E] rounded-xl flex items-center justify-center font-bold text-sm">CA</div>
          <div>
            <div className="font-bold text-lg">CivicAI</div>
            <div className="text-xs text-blue-200">Government Services Portal</div>
          </div>
        </div>
        <h1 className="text-3xl font-bold mb-4">Access every government<br/>benefit you deserve</h1>
        <p className="text-blue-200 mb-8">
          Register once. Our AI finds all schemes, jobs, and exams you qualify for across central and state government.
        </p>
        <div className="space-y-2">
          {['Personalised scheme recommendations','Government jobs & exam alerts','Track all your applications','AI-powered eligibility checks','Official government data only'].map(f => (
            <div key={f} className="flex items-center gap-2 text-blue-100 text-sm">
              <span className="text-[#2DD4BF]">✓</span> {f}
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center bg-[#F8FAFC] py-8 px-6 overflow-y-auto">
        <div className="w-full max-w-lg">
          <div className="md:hidden flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-[#1E3A8A] rounded-lg flex items-center justify-center font-bold text-white text-sm">CA</div>
            <span className="font-bold text-[#1E3A8A]">CivicAI</span>
          </div>
          <h2 className="text-2xl font-bold text-[#0F172A] mb-1">Create your account</h2>
          <p className="text-[#475569] text-sm mb-6">Fill in your details to get personalised government service recommendations</p>

          {error && (
            <div className="bg-[#FEE2E2] border border-[#FCA5A5] text-[#B91C1C] text-sm rounded-xl px-4 py-3 mb-5">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Personal details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Full Name <span className="text-[#DC2626]">*</span></label>
                <input type="text" required value={form.fullName} onChange={set('fullName')}
                  placeholder="As per Aadhaar" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Mobile Number</label>
                <input type="tel" value={form.phone} onChange={set('phone')}
                  placeholder="+91 XXXXX XXXXX" maxLength={13} className={inputCls} />
              </div>
            </div>

            <div>
              <label className={labelCls}>Email Address <span className="text-[#DC2626]">*</span></label>
              <input type="email" required value={form.email} onChange={set('email')} className={inputCls} />
            </div>

            <div>
              <label className={labelCls}>Password <span className="text-[#DC2626]">*</span> <span className="text-[#475569] font-normal">(min 8 characters)</span></label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} required minLength={8}
                  value={form.password} onChange={set('password')}
                  className={`${inputCls} pr-11`} />
                <button type="button" onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#475569] hover:text-[#1D4ED8] transition-colors p-1">
                  {showPassword
                    ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  }
                </button>
              </div>
            </div>

            {/* Profile details */}
            <div className="border-t border-[#E2E8F0] pt-4">
              <p className="text-xs font-semibold text-[#475569] uppercase tracking-wide mb-3">Profile Details <span className="font-normal text-[#94A3B8]">— helps us find relevant schemes for you</span></p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>State / UT</label>
                  <select value={form.state} onChange={set('state')} className={inputCls}>
                    <option value="">Select state</option>
                    {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Category</label>
                  <select value={form.category} onChange={set('category')} className={inputCls}>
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
                  <select value={form.occupation} onChange={set('occupation')} className={inputCls}>
                    <option value="">Select occupation</option>
                    {OCCUPATIONS.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Annual Income (₹)</label>
                  <input type="number" min={0} value={form.annualIncome} onChange={set('annualIncome')}
                    placeholder="e.g. 250000" className={inputCls} />
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full bg-[#1D4ED8] text-white py-3 rounded-xl hover:bg-blue-800 disabled:opacity-50 font-medium transition-colors mt-2">
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <p className="text-sm text-[#475569] mt-5 text-center">
            Already have an account?{' '}
            <Link to="/login" className="text-[#1D4ED8] font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
