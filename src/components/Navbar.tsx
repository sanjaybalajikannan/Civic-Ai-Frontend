import { useState, useEffect, useMemo } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'

function getInitials(): string {
  try {
    const token = localStorage.getItem('accessToken')
    if (!token) return 'U'
    const payload = JSON.parse(atob(token.split('.')[1])) as { name?: string; email?: string }
    const name = payload.name || payload.email || ''
    if (name.includes('@')) return name.slice(0, 2).toUpperCase()
    const parts = name.trim().split(' ')
    return parts.length >= 2 ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase() : name.slice(0, 2).toUpperCase()
  } catch { return 'U' }
}

const NAV_LINKS = [
  { to: '/dashboard', label: 'Home', icon: '🏠' },
  { to: '/services', label: 'Schemes', icon: '📋' },
  { to: '/jobs', label: 'Jobs', icon: '💼' },
  { to: '/ai', label: 'AI', icon: '🤖' },
  { to: '/applications', label: 'Applications', icon: '📁' },
]

function getRole(): string | null {
  try {
    const token = localStorage.getItem('accessToken')
    if (!token) return null
    const payload = JSON.parse(atob(token.split('.')[1])) as { roles?: string[] }
    return payload.roles?.[0] ?? null
  } catch { return null }
}

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark')
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const role = useMemo(() => getRole(), [])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const initials = useMemo(() => getInitials(), [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  function logout() {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    navigate('/login')
  }

  return (
    <nav className="sticky top-0 z-50 bg-[#1E3A8A]/95 backdrop-blur-md text-white border-b border-white/10 shadow-sm">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-11">
          <Link to="/dashboard" className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 bg-[#0F766E] rounded-lg flex items-center justify-center font-bold text-white text-xs">CA</div>
            <span className="font-bold text-sm tracking-tight">CivicAI</span>
          </Link>

          <div className="hidden md:flex items-center gap-0.5">
            {NAV_LINKS.map(link => (
              <Link key={link.to} to={link.to}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  location.pathname.startsWith(link.to)
                    ? 'bg-white/15 text-white'
                    : 'text-blue-200 hover:text-white hover:bg-white/10'
                }`}>
                {link.label}
              </Link>
            ))}
          </div>

          {/* Mobile icon nav */}
          <div className="flex md:hidden items-center gap-1">
            {NAV_LINKS.map(link => (
              <Link key={link.to} to={link.to}
                className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm transition-all ${
                  location.pathname.startsWith(link.to)
                    ? 'bg-white/15'
                    : 'text-blue-200 hover:bg-white/10'
                }`}>
                {link.icon}
              </Link>
            ))}
          </div>

          {role === 'ADMIN' && (
            <Link to="/admin/users"
              className={`hidden md:block px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                location.pathname.startsWith('/admin')
                  ? 'bg-white/15 text-white'
                  : 'text-blue-200 hover:text-white hover:bg-white/10'
              }`}>
              Users
            </Link>
          )}

          <div className="flex items-center gap-1">
            <button onClick={() => setDark(d => !d)}
              className="text-sm text-blue-200 hover:text-white hover:bg-white/10 transition-all px-2 py-1.5 rounded-lg"
              title={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
              {dark ? '☀️' : '🌙'}
            </button>
            <Link to="/profile"
              className="w-7 h-7 rounded-full bg-[#0F766E] flex items-center justify-center text-white text-xs font-bold hover:bg-teal-600 transition-colors"
              title="My Profile">
              {initials}
            </Link>
            <button onClick={logout}
              className="text-xs text-blue-200 hover:text-white hover:bg-white/10 transition-all px-3 py-1.5 rounded-lg">
              Sign out
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
