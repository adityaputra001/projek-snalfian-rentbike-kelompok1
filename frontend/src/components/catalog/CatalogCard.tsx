import { useLanguage } from '@/i18n/languageContext'
import { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  ImageIcon,
  Pencil,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { CatalogMotorcycle } from '@/data/catalogData'
import { AvailabilityBadge } from './AvailabilityBadge'
import { getMotorcycleStatusPresentation } from '@/data/motorcycleStatus'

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
    <article style={{ borderLeftColor: getMotorcycleStatusPresentation(motorcycle.status).color }} className="flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-l-4 border-neutral-200 bg-white transition-colors hover:border-neutral-400">
      <div
        className="relative flex w-full items-center justify-center overflow-hidden bg-neutral-100"
        style={{ aspectRatio: '4 / 3' }}
      >
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={motorcycle.name}
            width="800"
            height="600"
            loading="lazy"
            className="h-full w-full object-cover"
            onError={() => handleImageError(imageSrc)}
          />
        ) : (
          <div className="flex flex-col items-center gap-3 text-neutral-600">
            <ImageIcon className="size-10" strokeWidth={1.5} aria-hidden="true" />
            <span className="text-xs font-medium uppercase tracking-[0.2em]">
              {t("Add Photo")}
            </span>
          </div>
        )}
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <span className="max-w-[65%] break-words rounded-md bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral-800">
            {motorcycle.category}
          </span>
          <span className="break-words rounded-md bg-neutral-950 px-2.5 py-1.5 text-xs font-semibold text-white">
            {t("CODE:")} {motorcycle.code || t('Code not set')}
          </span>
        </div>

        {hasMultipleImages ? (
          <>
            <button
              type="button"
              className="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-lg bg-neutral-950 text-white hover:bg-neutral-700"
              aria-label={t('Previous photo', { name: motorcycle.name })}
              onClick={goToPreviousImage}
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-lg bg-neutral-950 text-white hover:bg-neutral-700"
              aria-label={t('Next photo', { name: motorcycle.name })}
              onClick={goToNextImage}
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
            <p role="status" aria-label={t('Photo counter', { number: safeActiveImageIndex + 1, total: availableImages.length })} className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-md bg-neutral-950 px-3 py-1.5 text-xs font-medium tabular-nums text-white">{safeActiveImageIndex + 1} / {availableImages.length}</p>
          </>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-4 p-4">
        <div>
          <h3 className="line-clamp-2 text-base font-semibold leading-6 tracking-normal text-[#0a0a0a]">
            {motorcycle.name}
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            <AvailabilityBadge status={motorcycle.status} />
          </div>
        </div>

        <div className="mt-auto grid grid-cols-2 gap-3 border-t border-neutral-200 pt-4">
          <div>
            <div className="text-xs font-medium text-neutral-600">
              <span>{t("Senin - Kamis")}</span>
            </div>
            <p className="mt-2 break-words text-sm font-semibold tabular-nums text-neutral-950">
              {motorcycle.weekdayPrice}
            </p>
          </div>
          <div>
            <div className="text-xs font-medium text-neutral-600">
              <span>{t("Jumat - Minggu")}</span>
            </div>
            <p className="mt-2 break-words text-sm font-semibold tabular-nums text-neutral-950">
              {motorcycle.weekendPrice}
            </p>
          </div>
        </div>

        <p className="-mt-2 text-xs text-neutral-600">{t('Per day')}</p>
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <Button
            type="button"
            variant="outline"
            className="w-full border-neutral-400 bg-white hover:border-neutral-800"
            disabled={!onViewDetail}
            onClick={() => onViewDetail?.(motorcycle)}
          >
            {t("Lihat Detail")}
          </Button>
          {motorcycle.apiId && onEdit ? (
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="size-11 border-neutral-400 bg-white hover:border-neutral-800"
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
