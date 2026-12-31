type Status = 'ONGOING' | 'OPEN' | 'CLOSING_SOON' | 'CLOSED' | 'UPCOMING'

function computeStatus(
  schemeType?: string,
  openDate?: string,
  closeDate?: string,
): Status {
  if (!openDate && !closeDate) return 'ONGOING'

  const now = Date.now()
  const open = openDate ? new Date(openDate).getTime() : null
  const close = closeDate ? new Date(closeDate).getTime() : null

  if (open && now < open) return 'UPCOMING'
  if (close && now > close) return 'CLOSED'
  if (close && close - now <= 30 * 24 * 60 * 60 * 1000) return 'CLOSING_SOON'
  return 'OPEN'
}

const CONFIG: Record<Status, { label: string; className: string; dotClass: string }> = {
  ONGOING:      { label: 'Always Open',  className: 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50', dotClass: 'bg-emerald-500' },
  OPEN:         { label: 'Open Now',     className: 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50', dotClass: 'bg-emerald-500' },
  CLOSING_SOON: { label: 'Closing Soon', className: 'bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800/50', dotClass: 'bg-amber-500 animate-pulse' },
  CLOSED:       { label: 'Closed',       className: 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700', dotClass: 'bg-zinc-400' },
  UPCOMING:     { label: 'Opening Soon', className: 'bg-indigo-100 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800/50', dotClass: 'bg-indigo-500' },
}

interface Props {
  schemeType?: string
  applicationOpenDate?: string
  applicationCloseDate?: string
  openDate?: string
  closeDate?: string
  size?: 'sm' | 'md'
}

export default function SchemeStatusBadge({ schemeType, applicationOpenDate, applicationCloseDate, openDate, closeDate, size = 'sm' }: Props) {
  const status = computeStatus(schemeType, openDate ?? applicationOpenDate, closeDate ?? applicationCloseDate)
  const cfg = CONFIG[status]
  const textSize = size === 'md' ? 'text-sm' : 'text-xs'

  return (
    <span className={`inline-flex items-center gap-1.5 border rounded-full px-2.5 py-1 font-medium ${textSize} ${cfg.className}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${cfg.dotClass}`} />
      {cfg.label}
    </span>
  )
}

export { computeStatus }
export type { Status }
