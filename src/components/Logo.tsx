interface LogoProps {
  /** px width of the icon square */
  size?: number
  showText?: boolean
  textSize?: string
  className?: string
  /** dark = white text (for use on dark hero panels) */
  textColor?: 'gradient' | 'white' | 'dark'
}

/** Logomark: 3 civic pillars + AI neural-network pediment, indigo→violet gradient */
export function LogoMark({ size = 40 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="CivicAI logo"
    >
      <defs>
        <linearGradient id="lm-bg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4338ca" />
          <stop offset="100%" stopColor="#6d28d9" />
        </linearGradient>
        <linearGradient id="lm-node" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a5b4fc" />
          <stop offset="100%" stopColor="#c4b5fd" />
        </linearGradient>
      </defs>

      {/* Background */}
      <rect width="48" height="48" rx="11" fill="url(#lm-bg)" />
      <rect width="48" height="48" rx="11" fill="white" fillOpacity="0.06" />

      {/* Base platform */}
      <rect x="6" y="37" width="36" height="3" rx="1.5" fill="white" fillOpacity="0.92" />

      {/* Three civic pillars */}
      <rect x="8"  y="25" width="6" height="12" rx="2" fill="white" fillOpacity="0.82" />
      <rect x="21" y="25" width="6" height="12" rx="2" fill="white" fillOpacity="0.82" />
      <rect x="34" y="25" width="6" height="12" rx="2" fill="white" fillOpacity="0.82" />

      {/* Neural pediment — connecting lines */}
      <line x1="11" y1="22" x2="37" y2="22" stroke="url(#lm-node)" strokeWidth="1.2" strokeOpacity="0.5" strokeLinecap="round" />
      <line x1="11" y1="22" x2="24" y2="11" stroke="url(#lm-node)" strokeWidth="1.5" strokeOpacity="0.8" strokeLinecap="round" />
      <line x1="24" y1="11" x2="37" y2="22" stroke="url(#lm-node)" strokeWidth="1.5" strokeOpacity="0.8" strokeLinecap="round" />

      {/* Side nodes */}
      <circle cx="11" cy="22" r="3"   fill="url(#lm-node)" fillOpacity="0.9" />
      <circle cx="37" cy="22" r="3"   fill="url(#lm-node)" fillOpacity="0.9" />

      {/* Apex node — AI spark */}
      <circle cx="24" cy="11" r="4.5" fill="url(#lm-node)" />
      <circle cx="24" cy="11" r="2"   fill="white" />
    </svg>
  )
}

/** Full logo: LogoMark + wordmark */
export default function Logo({
  size = 40,
  showText = true,
  textSize = 'text-base',
  className = '',
  textColor = 'gradient',
}: LogoProps) {
  const textCls =
    textColor === 'white'
      ? 'text-white'
      : textColor === 'dark'
      ? 'text-indigo-950'
      : 'text-gradient'

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} />
      {showText && (
        <span className={`font-bold tracking-tight ${textSize} ${textCls}`}>
          Civic<span className="font-extrabold">AI</span>
        </span>
      )}
    </div>
  )
}
