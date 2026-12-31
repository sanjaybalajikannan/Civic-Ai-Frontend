import { Link, useLocation } from 'react-router-dom'

export default function FloatingChat() {
  const location = useLocation()

  // Hide on the AI chat page itself, and on auth/onboarding pages
  const hidden = ['/ai', '/login', '/register', '/onboarding'].includes(location.pathname)
  if (hidden) return null

  return (
    <Link
      to="/ai"
      title="AI Advisor"
      className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-xl hover:shadow-indigo-500/40 flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95"
    >
      {/* Chat bubble icon */}
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
        <circle cx="9"  cy="10" r="1" fill="white" stroke="none" />
        <circle cx="12" cy="10" r="1" fill="white" stroke="none" />
        <circle cx="15" cy="10" r="1" fill="white" stroke="none" />
      </svg>
    </Link>
  )
}
