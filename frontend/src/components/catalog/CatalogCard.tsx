import { useLanguage } from '@/i18n/languageContext'
import { useState } from 'react'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  Info,
  Pencil,
  Tag,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { CatalogMotorcycle } from '@/data/catalogData'
import { cn } from '@/lib/utils'
import { AvailabilityBadge } from './AvailabilityBadge'

type CatalogCardProps = {
  motorcycle: CatalogMotorcycle
  onViewDetail?: (motorcycle: CatalogMotorcycle) => void
  onEdit?: (motorcycle: CatalogMotorcycle) => void
}

export function CatalogCard({
  motorcycle,
  onViewDetail,
  onEdit,
}: CatalogCardProps) {
  const { t } = useLanguage()
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [failedImages, setFailedImages] = useState<string[]>([])
  const availableImages = motorcycle.images.filter(
    (image) => !failedImages.includes(image),
  )
  const safeActiveImageIndex =
    activeImageIndex < availableImages.length ? activeImageIndex : 0
  const imageSrc = availableImages[safeActiveImageIndex]
  const hasMultipleImages = availableImages.length > 1

  function goToPreviousImage() {
    setActiveImageIndex(
      safeActiveImageIndex === 0
        ? availableImages.length - 1
        : safeActiveImageIndex - 1,
    )
  }

  function goToNextImage() {
    setActiveImageIndex(
      safeActiveImageIndex === availableImages.length - 1
        ? 0
        : safeActiveImageIndex + 1,
    )
  }

  function handleImageError(image: string) {
    setFailedImages((currentImages) => [...currentImages, image])
    setActiveImageIndex(0)
  }

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div
        className="relative flex w-full items-center justify-center overflow-hidden bg-gradient-to-br from-neutral-950 via-neutral-800 to-emerald-950"
        style={{ aspectRatio: '4 / 3' }}
      >
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={motorcycle.name}
            className="h-full w-full object-cover"
            onError={() => handleImageError(imageSrc)}
          />
        ) : (
          <div className="flex flex-col items-center gap-3 text-white/85">
            <ImageIcon className="size-10" strokeWidth={1.5} aria-hidden="true" />
            <span className="text-xs font-medium uppercase tracking-[0.2em]">
              {t("Add Photo")}
            </span>
          </div>
        )}
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <span className="rounded-md bg-[#22c55e] px-2.5 py-1 text-xs font-semibold uppercase text-[#0a0a0a] shadow-sm">
            {motorcycle.category}
          </span>
          <span className="rounded-md bg-black/55 px-2.5 py-1 text-xs font-semibold uppercase text-white backdrop-blur">
            {t("CODE:")} {motorcycle.code}
          </span>
        </div>

        {hasMultipleImages ? (
          <>
            <button
              type="button"
              className="absolute left-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg bg-black/50 text-white backdrop-blur transition hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e]"
              aria-label={t('Previous photo', { name: motorcycle.name })}
              onClick={goToPreviousImage}
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg bg-black/50 text-white backdrop-blur transition hover:bg-black/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22c55e]"
              aria-label={t('Next photo', { name: motorcycle.name })}
              onClick={goToNextImage}
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/40 px-2 py-1 backdrop-blur">
              {availableImages.map((image, index) => (
                <button
                  type="button"
                  key={image}
                  className={cn(
                    'size-2 rounded-full bg-white/50 transition',
                    index === safeActiveImageIndex && 'w-4 bg-[#22c55e]',
                  )}
                  aria-label={t('Select photo', { number: index + 1, name: motorcycle.name })}
                  onClick={() => setActiveImageIndex(index)}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div>
          <h3 className="line-clamp-2 text-base font-semibold leading-6 tracking-normal text-[#0a0a0a]">
            {motorcycle.name}
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-600">
              <Tag className="size-3.5" aria-hidden="true" />
              {motorcycle.code}
            </span>
            <AvailabilityBadge status={motorcycle.status} />
          </div>
        </div>

        <div className="mt-auto grid gap-2 sm:grid-cols-2">
          <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-neutral-500">
              <CalendarDays className="size-4" aria-hidden="true" />
              <span>{t("Senin - Kamis")}</span>
            </div>
            <p className="mt-2 text-sm font-semibold tracking-normal text-[#0a0a0a]">
              {motorcycle.weekdayPrice}
            </p>
          </div>
          <div className="rounded-lg border border-emerald-100 bg-[#22c55e]/10 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase text-[#15803d]">
              <CalendarDays className="size-4" aria-hidden="true" />
              <span>{t("Jumat - Minggu")}</span>
            </div>
            <p className="mt-2 text-sm font-semibold tracking-normal text-[#15803d]">
              {motorcycle.weekendPrice}
            </p>
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
          <Button
            type="button"
            className="h-10 bg-[#22c55e] text-[#0a0a0a] hover:bg-[#16a34a]"
            onClick={() => onViewDetail?.(motorcycle)}
          >
            <Info className="size-4" aria-hidden="true" />
            {t("Lihat Detail")}
          </Button>
          {motorcycle.apiId && onEdit ? (
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="h-10 w-full border-neutral-200 bg-white hover:border-[#22c55e] hover:bg-[#22c55e]/10 sm:w-10"
              aria-label={t('Edit motorcycle', { name: motorcycle.name })}
              onClick={() => onEdit(motorcycle)}
            >
              <Pencil className="size-4" aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  )
}
