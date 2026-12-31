import { useState, useEffect, useMemo } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LogoMark } from './Logo'
import { BASE_URL } from '../api/client'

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
function getUserName(): string {
  try {
    const token = localStorage.getItem('accessToken')
    if (!token) return 'Citizen'
    const payload = JSON.parse(atob(token.split('.')[1])) as { name?: string; email?: string }
    const raw = payload.name || payload.email || ''
    if (!raw) return 'Citizen'
    const local = raw.includes('@') ? raw.split('@')[0] : raw
    return local.charAt(0).toUpperCase() + local.slice(1)
  } catch { return 'Citizen' }
}
function getUserId(): string | null {
  try {
    const token = localStorage.getItem('accessToken')
    if (!token) return null
    return (JSON.parse(atob(token.split('.')[1])) as { sub?: string }).sub ?? null
  } catch { return null }
}
function getRole(): string | null {
  try {
    const token = localStorage.getItem('accessToken')
    if (!token) return null
    return (JSON.parse(atob(token.split('.')[1])) as { roles?: string[] }).roles?.[0] ?? null
  } catch { return null }
}

const NAV_LINKS = [
  {
    to: '/dashboard', label: 'Dashboard',
    Icon: () => (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
      </svg>
    )
  },
  {
    to: '/services', label: 'Schemes',
    Icon: () => (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>
      </svg>
    )
  },
  {
    to: '/jobs', label: 'Jobs & Exams',
    Icon: () => (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
        <line x1="12" y1="12" x2="12" y2="16"/><line x1="10" y1="14" x2="14" y2="14"/>
      </svg>
    )
  },
  {
    to: '/applications', label: 'Applications',
    Icon: () => (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
      </svg>
    )
  },
  {
    to: '/ai', label: 'AI Advisor', accent: true,
    Icon: () => (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
        <circle cx="9" cy="10" r="1" fill="currentColor" stroke="none"/>
        <circle cx="12" cy="10" r="1" fill="currentColor" stroke="none"/>
        <circle cx="15" cy="10" r="1" fill="currentColor" stroke="none"/>
      </svg>
    )
  },
]

function SidebarContent({ onClose }: { onClose?: () => void }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [photoFailed, setPhotoFailed] = useState(false)
  const userId = useMemo(() => getUserId(), [])
  const initials = useMemo(() => getInitials(), [])
  const userName = useMemo(() => getUserName(), [])
  const role = useMemo(() => getRole(), [])

  function logout() {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('sessionId')
    navigate('/login')
  }

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-5">
        <Link to="/dashboard" onClick={onClose} className="flex items-center gap-2.5">
          <LogoMark size={36} />
          <span className="font-bold text-sm text-zinc-100 tracking-tight">
            Civic<span className="font-extrabold">AI</span>
          </span>
        </Link>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 pb-3 space-y-0.5 overflow-y-auto">
        {NAV_LINKS.map(({ to, label, Icon, accent }) => {
          const active = to === '/dashboard'
            ? location.pathname === to
            : location.pathname.startsWith(to)
          return (
            <Link key={to} to={to} onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                active
                  ? accent
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-[0_0_20px_-5px_rgba(99,102,241,0.5)]'
                    : 'bg-indigo-500/[0.12] text-indigo-300'
                  : accent
                    ? 'text-indigo-400 hover:bg-indigo-500/10'
                    : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100'
              }`}>
              <span className={`shrink-0 ${active && !accent ? 'text-indigo-400' : ''}`}>
                <Icon />
              </span>
              <span>{label}</span>
              {active && !accent && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500" />}
            </Link>
          )
        })}

        {role === 'ADMIN' && (
          <>
            <div className="pt-4 pb-1 px-3">
              <p className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">Admin</p>
            </div>
            <Link to="/admin/users" onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                location.pathname.startsWith('/admin')
                  ? 'bg-indigo-500/[0.12] text-indigo-300'
                  : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100'
              }`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>
              </svg>
              Users
            </Link>
          </>
        )}
      </nav>

      {/* Bottom section */}
      <div className="px-3 pb-4 pt-3 border-t border-white/[0.06] space-y-1">
        <Link to="/profile" onClick={onClose}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/[0.05] transition-all group">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold shrink-0 overflow-hidden">
            {userId && !photoFailed
              ? <img src={`${BASE_URL}/api/v1/profile/photo/${userId}`} alt="" className="w-full h-full object-cover" onError={() => setPhotoFailed(true)} />
              : initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-zinc-100 truncate">{userName}</p>
            <p className="text-xs text-zinc-500 truncate">View profile</p>
          </div>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            className="text-zinc-600 group-hover:text-zinc-300 shrink-0">
            <path d="M9 18l6-6-6-6"/>
          </svg>
        </Link>

        <button onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-zinc-500 hover:bg-red-500/10 hover:text-red-400 transition-all">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
          </svg>
          Sign out
        </button>
      </div>
    </div>
  )
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const location = useLocation()

  useEffect(() => { setDrawerOpen(false) }, [location.pathname])

  return (
    <div className="flex h-screen bg-zinc-900 overflow-hidden">

      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 shrink-0 bg-zinc-950 border-r border-white/[0.06]">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-zinc-950 shadow-2xl border-r border-white/[0.06]">
            <SidebarContent onClose={() => setDrawerOpen(false)} />
          </aside>
        </div>
      )}

      {/* Content area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile top bar */}
        <header className="md:hidden flex items-center justify-between h-14 px-4 bg-zinc-950 border-b border-white/[0.06] shrink-0">
          <button onClick={() => setDrawerOpen(true)}
            className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-white/[0.06] text-zinc-400 transition-all">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
          <LogoMark size={34} />
          <div className="w-9" />
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
