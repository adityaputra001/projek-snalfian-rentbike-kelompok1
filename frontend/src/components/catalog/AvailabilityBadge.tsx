import { useLanguage } from '@/i18n/languageContext'
import { getMotorcycleStatusPresentation, type MotorcycleStatus } from '@/data/motorcycleStatus'
import { cn } from '@/lib/utils'

export function AvailabilityBadge({ status }: { status: MotorcycleStatus | null }) {
  const { t } = useLanguage()
  const presentation = getMotorcycleStatusPresentation(status)
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium', presentation.badge)}>
      <span className="size-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />
      {t(presentation.labelKey)}
    </span>
  )
}
