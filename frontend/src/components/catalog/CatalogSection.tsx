import { useLanguage } from '@/i18n/languageContext'
import type { CatalogMotorcycle } from '@/data/catalogData'
import { CatalogCard } from '@/components/catalog/CatalogCard'

type CatalogSectionProps = {
  title: string
  description: string
  motorcycles: CatalogMotorcycle[]
  onViewDetail?: (motorcycle: CatalogMotorcycle) => void
  onEdit?: (motorcycle: CatalogMotorcycle) => void
}

export function CatalogSection({
  title,
  description,
  motorcycles,
  onViewDetail,
  onEdit,
}: CatalogSectionProps) {
  const { t } = useLanguage()
  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#15803d]">
            {t("Catalog")}
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-normal text-[#0a0a0a]">
            {title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-500">
            {description}
          </p>
        </div>
        <span className="w-fit rounded-md border border-neutral-200 bg-white px-3 py-1.5 text-sm font-medium text-neutral-600">
          {motorcycles.length} {t("units")}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {motorcycles.map((motorcycle) => (
          <CatalogCard
            key={motorcycle.id}
            motorcycle={motorcycle}
            onViewDetail={onViewDetail}
            onEdit={onEdit}
          />
        ))}
      </div>
    </section>
  )
}
