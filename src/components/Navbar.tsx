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

function getRole(): string | null {
  try {
    const token = localStorage.getItem('accessToken')
    if (!token) return null
    const payload = JSON.parse(atob(token.split('.')[1])) as { roles?: string[] }
    return payload.roles?.[0] ?? null
  } catch { return null }
}

const NAV_LINKS = [
  { to: '/dashboard', label: 'Home', icon: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
  )},
  { to: '/services', label: 'Schemes', icon: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
  )},
  { to: '/jobs', label: 'Jobs', icon: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg>
  )},
  { to: '/ai', label: 'AI Chat', icon: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
  )},
  { to: '/applications', label: 'Applications', icon: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
  )},
]

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark')
  const [scrolled, setScrolled] = useState(false)
  const role = useMemo(() => getRole(), [])
  const initials = useMemo(() => getInitials(), [])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function logout() {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('sessionId')
    navigate('/login')
  }

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${
      scrolled
        ? 'bg-white/90 dark:bg-zinc-950/90 backdrop-blur-xl shadow-sm border-b border-indigo-100/80 dark:border-white/5'
        : 'bg-white/70 dark:bg-zinc-950/70 backdrop-blur-md border-b border-indigo-50 dark:border-white/5'
    }`}>
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          <Link to="/dashboard" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-brand group-hover:scale-105 transition-transform">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
              </svg>
            </div>
            <span className="font-bold text-sm text-gradient hidden sm:block">CivicAI</span>
          </Link>

          <div className="hidden md:flex items-center bg-indigo-50/60 dark:bg-zinc-800/60 rounded-2xl p-1 gap-0.5">
            {NAV_LINKS.map(link => {
              const active = location.pathname.startsWith(link.to)
              return (
                <Link key={link.to} to={link.to}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 ${
                    active
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                      : 'text-indigo-900/70 dark:text-zinc-300 hover:bg-white/60 dark:hover:bg-zinc-700/60 hover:text-indigo-900 dark:hover:text-white'
                  }`}>
                  {link.icon}
                  {link.label}
                </Link>
              )
            })}
            {role === 'ADMIN' && (
              <Link to="/admin/users"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 ${
                  location.pathname.startsWith('/admin')
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                    : 'text-indigo-900/70 dark:text-zinc-300 hover:bg-white/60 dark:hover:bg-zinc-700/60'
                }`}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>
                Admin
              </Link>
            )}
          </div>

          {/* Mobile icon nav */}
          <div className="flex md:hidden items-center gap-0.5">
            {NAV_LINKS.map(link => {
              const active = location.pathname.startsWith(link.to)
              return (
                <Link key={link.to} to={link.to}
                  className={`w-8 h-8 flex items-center justify-center rounded-xl transition-all ${
                    active
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white'
                      : 'text-indigo-700/60 dark:text-zinc-400 hover:bg-indigo-50 dark:hover:bg-zinc-800'
                  }`}>
                  {link.icon}
                </Link>
              )
            })}
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => setDark(d => !d)}
              className="w-8 h-8 flex items-center justify-center rounded-xl text-indigo-700 dark:text-zinc-300 hover:bg-indigo-50 dark:hover:bg-zinc-800 transition-all"
              title={dark ? 'Light mode' : 'Dark mode'}>
              {dark
                ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
                : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>
              }
            </button>
            <Link to="/profile"
              className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white text-xs font-bold shadow-sm hover:scale-105 transition-transform">
              {initials}
            </Link>
            <button onClick={logout}
              className="hidden sm:flex items-center gap-1.5 text-xs text-indigo-700/70 dark:text-zinc-400 hover:text-indigo-900 dark:hover:text-white hover:bg-indigo-50 dark:hover:bg-zinc-800 px-3 py-1.5 rounded-xl transition-all">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>
              Sign out
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
