import { useLanguage } from '@/i18n/languageContext'
import { Skeleton } from '@/components/ui/skeleton'

export function AdminAccessSkeleton() {
  const { t } = useLanguage()
  return (
    <div role="status" aria-busy="true" className="mx-auto max-w-lg space-y-6 rounded-xl border border-neutral-200 bg-white p-5 sm:p-8">
      <h1 className="text-xl font-semibold">{t('Checking admin access')}</h1>
      <div aria-hidden="true" className="space-y-5"><Skeleton className="h-5 w-3/4" /><Skeleton className="h-12" /><Skeleton className="h-12" /><Skeleton className="h-11" /></div>
    </div>
  )
}
