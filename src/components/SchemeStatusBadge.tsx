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

const CONFIG: Record<Status, { label: string; className: string; dot: string }> = {
  ONGOING:      { label: 'Always Open',  className: 'bg-[#DCFCE7] text-[#15803D] border-[#86EFAC]',  dot: 'bg-[#15803D]' },
  OPEN:         { label: 'Open Now',     className: 'bg-[#DCFCE7] text-[#15803D] border-[#86EFAC]',  dot: 'bg-[#15803D]' },
  CLOSING_SOON: { label: 'Closing Soon', className: 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',  dot: 'bg-[#B45309]' },
  CLOSED:       { label: 'Closed',       className: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]',  dot: 'bg-[#475569]' },
  UPCOMING:     { label: 'Opening Soon', className: 'bg-[#DBEAFE] text-[#1D4ED8] border-[#BFDBFE]',  dot: 'bg-[#1D4ED8]' },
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
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  )
}

export { computeStatus }
export type { Status }
