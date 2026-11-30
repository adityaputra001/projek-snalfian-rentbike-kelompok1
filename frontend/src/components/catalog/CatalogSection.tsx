import { useLanguage } from '@/i18n/languageContext'
import type { CatalogMotorcycle } from '@/data/catalogData'
import { CatalogCard } from '@/components/catalog/CatalogCard'
import { CatalogGridSkeleton } from './CatalogSkeleton'

type CatalogSectionProps = {
  title: string
  description: string
  motorcycles: CatalogMotorcycle[]
  isLoading?: boolean
  onViewDetail?: (motorcycle: CatalogMotorcycle) => void
  onEdit?: (motorcycle: CatalogMotorcycle) => void
}

export function CatalogSection({
  title,
  description,
  motorcycles,
  isLoading = false,
  onViewDetail,
  onEdit,
}: CatalogSectionProps) {
  const { t } = useLanguage()
  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-neutral-950">
            {title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-600">
            {description}
          </p>
        </div>
        {!isLoading ? <span className="w-fit rounded-md border border-neutral-200 bg-white px-3 py-1.5 text-sm font-medium text-neutral-600">
          {motorcycles.length} {t("units")}
        </span> : null}
      </div>

      {isLoading ? <CatalogGridSkeleton label={t('Loading catalog from database...')} /> : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {motorcycles.map((motorcycle) => (
          <CatalogCard
            key={motorcycle.id}
            motorcycle={motorcycle}
            onViewDetail={onViewDetail}
            onEdit={onEdit}
          />
        ))}
      </div>}
    </section>
  )
}
