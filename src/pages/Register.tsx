import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { AuthResponse } from '../api/auth'

export default function Register() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await api.post<AuthResponse>('/api/v1/auth/register', { email, password })
      localStorage.setItem('accessToken', data.accessToken)
      localStorage.setItem('refreshToken', data.refreshToken)
      navigate('/onboarding')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-[#1E3A8A] to-[#1D4ED8] flex-col justify-center p-12 text-white">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-[#0F766E] rounded-xl flex items-center justify-center font-bold text-sm">CA</div>
          <div>
            <div className="font-bold text-lg">CivicAI</div>
            <div className="text-xs text-blue-200">Government Services Portal</div>
          </div>
        </div>
        <h1 className="text-3xl font-bold mb-4">Start your journey to<br/>government benefits</h1>
        <p className="text-blue-200">
          Create a free account and let AI find the schemes you deserve — from health cover to education scholarships.
        </p>
        <div className="mt-8 space-y-2">
          {['Find schemes you qualify for', 'Track your applications', 'AI-powered eligibility check', 'Official government data only'].map(f => (
            <div key={f} className="flex items-center gap-2 text-blue-100 text-sm">
              <span className="text-[#2DD4BF]">✓</span> {f}
            </div>
          ))}
        </div>
      </div>
      <div className="flex-1 flex items-center justify-center bg-[#F8FAFC] p-8">
        <div className="w-full max-w-md">
          <div className="md:hidden flex items-center gap-3 mb-8">
            <div className="w-8 h-8 bg-[#1E3A8A] rounded-lg flex items-center justify-center font-bold text-white text-sm">CA</div>
            <span className="font-bold text-[#1E3A8A]">CivicAI</span>
          </div>
          <h2 className="text-2xl font-bold text-[#0F172A] mb-1">Create account</h2>
          <p className="text-[#475569] text-sm mb-8">Free access to 20+ government schemes</p>
          {error && (
            <div className="bg-[#FEE2E2] border border-[#FCA5A5] text-[#B91C1C] text-sm rounded-xl px-4 py-3 mb-6">{error}</div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">Email address</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                className="w-full border border-[#E2E8F0] rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:border-transparent text-sm bg-white text-[#0F172A]" />
            </div>
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Password <span className="text-[#475569] font-normal">(min 8 characters)</span>
              </label>
              <input type="password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)}
                className="w-full border border-[#E2E8F0] rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] focus:border-transparent text-sm bg-white text-[#0F172A]" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-[#0F766E] text-white py-3 rounded-xl hover:bg-teal-700 disabled:opacity-50 font-medium transition-colors">
              {loading ? 'Creating account…' : 'Get started free'}
            </button>
          </form>
          <p className="text-sm text-[#475569] mt-6 text-center">
            Already have an account?{' '}
            <Link to="/login" className="text-[#1D4ED8] font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
