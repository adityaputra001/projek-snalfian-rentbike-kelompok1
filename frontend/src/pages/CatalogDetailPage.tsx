import { useLanguage } from '@/i18n/languageContext'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Gauge,
  ImageIcon,
  MapPin,
  Pencil,
} from 'lucide-react'
import { CatalogSection } from '@/components/catalog/CatalogSection'
import { AvailabilityBadge } from '@/components/catalog/AvailabilityBadge'
import { UnitInquiry } from '@/components/catalog/UnitInquiry'
import { Button } from '@/components/ui/button'
import type { CatalogMotorcycle } from '@/data/catalogData'
import { cn } from '@/lib/utils'
import { getMotorcycleCatalogs } from '@/services/motorcycleApi'
import { useAdmin } from '@/auth/adminContext'

export function CatalogDetailPage() {
  const { t } = useLanguage()
  const { user } = useAdmin()
  const isAdmin = Boolean(user && !user.mustChangePassword)
  const navigate = useNavigate()
  const { id } = useParams()
  const catalogId = id ? Number(id) : null
  const [catalog, setCatalog] = useState<CatalogMotorcycle | null>(null)
  const [relatedCatalogs, setRelatedCatalogs] = useState<CatalogMotorcycle[]>(
    [],
  )
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadCatalog() {
      setCatalog(null)
      setError('')
      if (!catalogId) {
        setError('Catalog tidak ditemukan.')
        setIsLoading(false)
        return
      }

      try {
        setIsLoading(true)
        const catalogs = await getMotorcycleCatalogs()
        const selectedCatalog = catalogs.find(
          (motorcycle) => motorcycle.apiId === catalogId,
        )

        if (!selectedCatalog) {
          throw new Error('Catalog tidak ditemukan.')
        }

        const sameCategoryCatalogs = catalogs.filter(
          (motorcycle) =>
            motorcycle.apiId !== catalogId &&
            motorcycle.category === selectedCatalog.category,
        )
        const otherCatalogs = catalogs.filter(
          (motorcycle) =>
            motorcycle.apiId !== catalogId &&
            motorcycle.category !== selectedCatalog.category,
        )

        if (isMounted) {
          setCatalog(selectedCatalog)
          setRelatedCatalogs([...sameCategoryCatalogs, ...otherCatalogs].slice(0, 3))
          setActiveImageIndex(0)
          setError('')
        }
      } catch (loadError) {
        if (isMounted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Gagal mengambil detail kendaraan.',
          )
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadCatalog()

    return () => {
      isMounted = false
    }
  }, [catalogId])

  const images = catalog?.images || []
  const activeImage = images[activeImageIndex]

  function openCatalogDetail(selectedCatalog: CatalogMotorcycle) {
    if (selectedCatalog.apiId) {
      navigate(`/motor/${selectedCatalog.apiId}`)
    }
  }

  function openEditCatalog(selectedCatalog: CatalogMotorcycle) {
    if (selectedCatalog.apiId) {
      navigate(`/motor/${selectedCatalog.apiId}/edit`)
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#15803d]">
              {t("Vehicle Detail")}
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#0a0a0a]">
              {catalog?.apiId === catalogId ? catalog.name : t("Motorcycle Catalog")}
            </h1>
            <p className="mt-3 text-sm leading-6 text-neutral-500">
              {t("Lihat informasi kendaraan, harga sewa, area pemakaian, dan foto unit sebelum melanjutkan proses rental.")}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="border-neutral-200 bg-white"
              onClick={() => navigate('/motor')}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              {t("Back")}
            </Button>
            {isAdmin && catalog?.apiId === catalogId && catalog?.apiId ? (
              <Button
                type="button"
                className="bg-[#22c55e] text-[#0a0a0a] hover:bg-[#16a34a]"
                onClick={() => navigate(`/motor/${catalog.apiId}/edit`)}
              >
                <Pencil className="size-4" aria-hidden="true" />
                {t("Edit Catalog")}
              </Button>
            ) : null}
          </div>
        </div>
      </section>

      {isLoading ? (
        <div className="rounded-lg border border-neutral-200 bg-white p-5 text-sm text-neutral-500 shadow-sm">
          {t("Loading detail kendaraan...")}
        </div>
      ) : null}

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {t(error)}
        </div>
      ) : null}

      {catalog && catalog.apiId === catalogId && !isLoading ? (
        <>
          <section className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(360px,0.85fr)]">
            <div className="space-y-4">
              <div
                className="relative flex w-full items-center justify-center overflow-hidden rounded-lg border border-neutral-200 bg-gradient-to-br from-neutral-950 via-neutral-800 to-emerald-950 shadow-sm"
                style={{ aspectRatio: '4 / 3' }}
              >
                {activeImage ? (
                  <img
                    src={activeImage}
                    alt={catalog.name}
                    width="960"
                    height="720"
                    fetchPriority="high"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-3 text-white/85">
                    <ImageIcon
                      className="size-12"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-medium uppercase tracking-[0.2em]">
                      {t("Add Photo")}
                    </span>
                  </div>
                )}
                <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
                  <span className="rounded-md bg-[#22c55e] px-2.5 py-1 text-xs font-semibold uppercase text-[#0a0a0a] shadow-sm">
                    {catalog.category}
                  </span>
                  <span className="rounded-md bg-black/55 px-2.5 py-1 text-xs font-semibold uppercase text-white backdrop-blur">
                    {t("CODE:")} {catalog.code}
                  </span>
                </div>
              </div>

              {images.length > 1 ? (
                <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
                  {images.map((image, index) => (
                    <button
                      type="button"
                      key={image}
                      aria-label={t('Select photo', { number: index + 1, name: catalog.name })}
                      aria-pressed={index === activeImageIndex}
                      className={cn(
                        'overflow-hidden rounded-lg border bg-white transition',
                        index === activeImageIndex
                          ? 'border-[#22c55e] ring-2 ring-[#22c55e]/25'
                          : 'border-neutral-200 hover:border-[#22c55e]',
                      )}
                      style={{ aspectRatio: '4 / 3' }}
                      onClick={() => setActiveImageIndex(index)}
                    >
                      <img
                        src={image}
                        alt={`${catalog.name} ${index + 1}`}
                        width="160"
                        height="120"
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="space-y-4">
              <div className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
                <h2 className="text-base font-semibold text-neutral-950">{t('Unit availability')}</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  <AvailabilityBadge status={catalog.status} />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <InfoCard
                  icon={<CalendarDays className="size-4" aria-hidden="true" />}
                  label={t("Senin - Kamis")}
                  value={catalog.weekdayPrice}
                />
                <InfoCard
                  icon={<CalendarDays className="size-4" aria-hidden="true" />}
                  label={t("Jumat - Minggu")}
                  value={catalog.weekendPrice}
                />
                <InfoCard
                  icon={<Gauge className="size-4" aria-hidden="true" />}
                  label={t("Kapasitas Mesin")}
                  value={catalog.engineCc ? `${catalog.engineCc} CC` : '-'}
                />
                <InfoCard
                  icon={<MapPin className="size-4" aria-hidden="true" />}
                  label={t("Area Pemakaian")}
                  value={catalog.serviceArea || '-'}
                />
              </div>

              <UnitInquiry motorcycle={catalog} />

              <div className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
                <h2 className="text-base font-semibold text-neutral-950">
                  {t("Detail Informasi")}
                </h2>
                <div className="mt-4 space-y-3 text-sm leading-6 text-neutral-600">
                  {catalog.description.length ? (
                    catalog.description.map((description) => (
                      <p key={description}>{description}</p>
                    ))
                  ) : (
                    <p>{t("Belum ada deskripsi tambahan.")}</p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {relatedCatalogs.length ? (
            <CatalogSection
              title={t("Katalog Serupa")}
              description={t("Pilihan lain dari kategori yang sama atau unit lain yang mungkin cocok untuk kebutuhan rental.")}
              motorcycles={relatedCatalogs}
              onViewDetail={openCatalogDetail}
              onEdit={isAdmin ? openEditCatalog : undefined}
            />
          ) : null}
        </>
      ) : null}
    </div>
  )
}

type InfoCardProps = {
  icon: React.ReactNode
  label: string
  value: string
  accent?: boolean
}

function InfoCard({ icon, label, value, accent = false }: InfoCardProps) {
  return (
    <div
      className={cn(
        'rounded-lg border p-4',
        accent
          ? 'border-emerald-100 bg-[#22c55e]/10'
          : 'border-neutral-200 bg-white',
      )}
    >
      <div
        className={cn(
          'flex items-center gap-2 text-xs font-semibold uppercase',
          accent ? 'text-[#15803d]' : 'text-neutral-500',
        )}
      >
        {icon}
        <span>{label}</span>
      </div>
      <p
        className={cn(
          'mt-2 text-lg font-semibold tracking-normal',
          accent ? 'text-[#15803d]' : 'text-[#0a0a0a]',
        )}
      >
        {value}
      </p>
    </div>
  )
}
