import { useLanguage } from '@/i18n/languageContext'
import type { MotorcycleStatus } from '@/data/motorcycleStatus'
import { cn } from '@/lib/utils'

const colors: Record<MotorcycleStatus, string> = {
  AVAILABLE: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  BOOKED: 'border-amber-200 bg-amber-50 text-amber-800',
  RENTED: 'border-blue-200 bg-blue-50 text-blue-800',
  MAINTENANCE: 'border-orange-200 bg-orange-50 text-orange-800',
  INACTIVE: 'border-neutral-200 bg-neutral-100 text-neutral-600',
}

export function AvailabilityBadge({ status }: { status: MotorcycleStatus | null }) {
  const { t } = useLanguage()
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium', status ? colors[status] : 'border-neutral-200 bg-neutral-50 text-neutral-500')}>
      <span className="size-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />
      {t(`Availability ${status || 'UNKNOWN'}`)}
    </span>
  )
}
