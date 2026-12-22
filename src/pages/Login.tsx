import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { AuthResponse } from '../api/auth'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await api.post<AuthResponse>('/api/v1/auth/login', { email, password })
      localStorage.setItem('accessToken', data.accessToken)
      localStorage.setItem('refreshToken', data.refreshToken)
      if (data.sessionId) localStorage.setItem('sessionId', data.sessionId)
      navigate('/dashboard')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-[#1E3A8A] to-[#1D4ED8] flex-col justify-between p-12 text-white">
        <div>
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-[#0F766E] rounded-xl flex items-center justify-center font-bold text-sm">CA</div>
            <div>
              <div className="font-bold text-lg leading-tight">CivicAI</div>
              <div className="text-xs text-blue-200">Government Services Portal</div>
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4 leading-tight">India's Smartest<br/>Government Navigator</h1>
          <p className="text-blue-200 text-lg">
            Ask questions, discover schemes, check eligibility — all powered by AI and official government data.
          </p>
        </div>
        <div className="space-y-3">
          {['Ayushman Bharat (PM-JAY)', 'PM-KISAN Samman Nidhi', 'National Scholarship Portal', 'PM Awas Yojana', 'PM MUDRA Yojana'].map(s => (
            <div key={s} className="flex items-center gap-2 text-blue-100 text-sm">
              <span className="text-[#2DD4BF]">✓</span> {s}
            </div>
          ))}
          <p className="text-blue-300 text-xs mt-4">20+ official government schemes in one place</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center bg-[#F8FAFC] p-8">
        <div className="w-full max-w-md">
          <div className="md:hidden flex items-center gap-3 mb-8">
            <div className="w-8 h-8 bg-[#1E3A8A] rounded-lg flex items-center justify-center font-bold text-white text-sm">CA</div>
            <span className="font-bold text-[#1E3A8A]">CivicAI</span>
          </div>
          <h2 className="text-2xl font-bold text-[#0F172A] mb-1">Sign in</h2>
          <p className="text-[#475569] text-sm mb-8">Access your government services dashboard</p>
          {error && (
            <div className="bg-[#FEE2E2] border border-[#FCA5A5] text-[#B91C1C] text-sm rounded-xl px-4 py-3 mb-6">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">Email address</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                className="w-full border border-[#E2E8F0] rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:border-transparent text-sm bg-white text-[#0F172A]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">Password</label>
              <div className="relative">
                <input type={showPassword ? 'text' : 'password'} required value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full border border-[#E2E8F0] rounded-xl px-4 py-3 pr-11 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:border-transparent text-sm bg-white text-[#0F172A]" />
                <button type="button" onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#475569] hover:text-[#1D4ED8] transition-colors p-1">
                  {showPassword
                    ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  }
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-[#1D4ED8] text-white py-3 rounded-xl hover:bg-blue-800 disabled:opacity-50 font-medium transition-colors">
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
          <p className="text-sm text-[#475569] mt-6 text-center">
            New to CivicAI?{' '}
            <Link to="/register" className="text-[#1D4ED8] font-medium hover:underline">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
