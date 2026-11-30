import { Skeleton } from '@/components/ui/skeleton'

export function CatalogGridSkeleton({ label, count = 6 }: { label: string; count?: number }) {
  return (
    <div role="status" aria-busy="true" aria-label={label}>
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className="min-w-0 overflow-hidden rounded-xl border border-neutral-200 bg-white">
            <Skeleton className="aspect-[4/3] rounded-none" />
            <div className="space-y-4 p-4">
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-6 w-1/2" />
              <div className="grid grid-cols-2 gap-3"><Skeleton className="h-16" /><Skeleton className="h-16" /></div>
              <Skeleton className="h-11" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function CatalogDetailSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={label}>
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,.85fr)]">
        <div className="space-y-4"><Skeleton className="aspect-[4/3] rounded-xl" /><div className="grid grid-cols-4 gap-3">{Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="aspect-square" />)}</div></div>
        <div className="space-y-4 rounded-xl border border-neutral-200 bg-white p-5"><Skeleton className="h-6 w-2/3" /><Skeleton className="h-8 w-1/2" /><div className="grid grid-cols-2 gap-3">{Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-24" />)}</div><Skeleton className="h-24" /><Skeleton className="h-12" /></div>
      </div>
    </div>
  )
}

export function CatalogFormSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className="space-y-6 rounded-xl border border-neutral-200 bg-white p-5 sm:p-7">
      <span className="sr-only">{label}</span>
      <Skeleton className="h-8 w-2/3 max-w-sm" />
      <div aria-hidden="true" className="grid gap-6 sm:grid-cols-2">{Array.from({ length: 8 }, (_, index) => <div key={index} className="space-y-2"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-12" /></div>)}</div>
      <Skeleton className="h-36" />
    </div>
  )
}
