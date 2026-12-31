import { Link, useLocation } from 'react-router-dom'

const TABS = [
  { to: '/dashboard', label: 'Home', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
  )},
  { to: '/services', label: 'Schemes', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
  )},
  { to: '/jobs', label: 'Jobs', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg>
  )},
  { to: '/applications', label: 'Apply', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
  )},
  { to: '/profile', label: 'Profile', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
  )},
]

const HIDDEN_ON = ['/login', '/register', '/onboarding']

export default function BottomNav() {
  const location = useLocation()
  if (HIDDEN_ON.includes(location.pathname)) return null

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white/90 dark:bg-zinc-950/90 backdrop-blur-xl border-t border-zinc-100 dark:border-white/[0.06] pb-safe">
      <div className="flex items-center justify-around h-16 px-2">
        {TABS.map(tab => {
          const active = location.pathname.startsWith(tab.to)
          return (
            <Link key={tab.to} to={tab.to}
              className="flex flex-col items-center gap-0.5 min-w-0 flex-1 py-2 transition-all">
              <span className={`flex items-center justify-center w-10 h-6 rounded-lg transition-all duration-200 ${
                active
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-zinc-400 dark:text-zinc-500'
              }`}>
                {tab.icon}
              </span>
              <span className={`text-[10px] font-medium transition-colors ${
                active ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-400 dark:text-zinc-500'
              }`}>{tab.label}</span>
              {active && (
                <span className="absolute bottom-2 w-1 h-1 rounded-full bg-indigo-500" />
              )}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
