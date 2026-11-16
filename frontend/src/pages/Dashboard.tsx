import { useLanguage } from '@/i18n/languageContext'
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowRight,
  CalendarDays,
  Gauge,
  MapPin,
  Search,
  ShieldCheck,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import heroImage from '@/assets/hero.png'
import { getMotorcycleCatalogs } from '@/services/motorcycleApi'
import { AvailabilityBadge } from '@/components/catalog/AvailabilityBadge'
import type { MotorcycleStatus } from '@/data/motorcycleStatus'

export function Dashboard() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [searchKeyword, setSearchKeyword] = useState('')
  const [heroImages, setHeroImages] = useState<string[]>([heroImage])
  const [activeHeroIndex, setActiveHeroIndex] = useState(0)
  const [featuredCatalogs, setFeaturedCatalogs] = useState<
    {
      id: string
      apiId?: number
      status: MotorcycleStatus | null
      name: string
      code: string
      category: string
      image?: string
      price: string
    }[]
  >([])

  useEffect(() => {
    let isMounted = true

    async function loadHeroImages() {
      try {
        const catalogs = await getMotorcycleCatalogs()
        const images = catalogs
          .flatMap((catalog) => catalog.images)
          .filter(Boolean)
          .slice(0, 6)

        if (isMounted && images.length) {
          setHeroImages(images)
          setFeaturedCatalogs(
            catalogs.slice(0, 4).map((catalog) => ({
              id: catalog.id,
              apiId: catalog.apiId,
              status: catalog.status,
              name: catalog.name,
              code: catalog.code,
              category: catalog.category,
              image: catalog.images[0],
              price: catalog.weekdayPrice,
            })),
          )
        }
      } catch {
        if (isMounted) {
          setHeroImages([heroImage])
        }
      }
    }

    loadHeroImages()

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (heroImages.length <= 1) {
      return undefined
    }

    const intervalId = window.setInterval(() => {
      setActiveHeroIndex((currentIndex) => (currentIndex + 1) % heroImages.length)
    }, 4200)

    return () => window.clearInterval(intervalId)
  }, [heroImages.length])

  const quickHighlights = useMemo(
    () => [
      { label: 'Area', value: 'Jakarta - Tangerang', icon: MapPin },
      { label: 'Sewa', value: 'Harian / Bulanan', icon: CalendarDays },
      { label: 'Catalog', value: 'Unit siap pilih', icon: Search },
    ],
    [],
  )

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const keyword = searchKeyword.trim()

    navigate(keyword ? `/motor?search=${encodeURIComponent(keyword)}` : '/motor')
  }

  return (
    <div className="space-y-0">
      <section className="relative min-h-[calc(100vh-80px)] overflow-hidden bg-[#0a0a0a] text-white shadow-sm">
        {heroImages.map((image, index) => (
          <img
            key={`${image}-${index}`}
            src={image}
            alt=""
            className={`absolute inset-0 h-full w-full object-cover transition duration-1000 ${
              index === activeHeroIndex
                ? 'scale-105 opacity-70'
                : 'scale-100 opacity-0'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(10,10,10,0.96),rgba(10,10,10,0.72),rgba(10,10,10,0.36))]" />
        <div className="relative mx-auto grid min-h-[calc(100vh-80px)] w-full max-w-7xl content-center gap-8 px-4 py-10 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[#22c55e]">
              SNALFIANN RENTBIKE
            </p>
            <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-tight tracking-normal sm:text-6xl lg:text-7xl">
              {t("Temukan motor pilihan untuk setiap perjalanan.")}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-neutral-200">
              {t("Pilih unit rental dengan tampilan catalog yang jelas, foto detail, dan harga harian yang mudah dibandingkan.")}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button
                className="h-11 bg-[#22c55e] px-5 text-[#0a0a0a] hover:bg-[#16a34a]"
                onClick={() => navigate('/motor')}
              >
                {t("Lihat Catalog Motor")}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
              <Button
                variant="outline"
                className="h-11 border-white/20 bg-white/10 px-5 text-white backdrop-blur hover:bg-white/20"
                onClick={() => navigate('/information')}
              >
                {t("Informasi Rental")}
              </Button>
            </div>
          </div>

          <div className="rounded-lg border border-white/15 bg-white/15 p-3 text-white shadow-lg backdrop-blur-xl">
            <form className="grid gap-3 lg:grid-cols-[1fr_auto]" onSubmit={submitSearch}>
              <label className="relative block">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchKeyword}
                  placeholder={t("Cari XMAX, ZX25R, kode unit, atau brand...")}
                  className="h-12 w-full rounded-lg border border-white/20 bg-white/90 pl-10 pr-3 text-sm text-[#0a0a0a] outline-none transition placeholder:text-neutral-500 focus:border-[#22c55e] focus:bg-white focus:ring-2 focus:ring-[#22c55e]/25"
                  onChange={(event) => setSearchKeyword(event.target.value)}
                />
              </label>
              <Button
                type="submit"
                className="h-12 bg-[#22c55e] px-6 text-[#0a0a0a] hover:bg-[#16a34a]"
              >
                {t("Cari Kendaraan")}
              </Button>
            </form>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {quickHighlights.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/10 px-3 py-2 backdrop-blur"
                >
                  <item.icon className="size-4 text-[#15803d]" aria-hidden="true" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-white/60">
                      {t(item.label)}
                    </p>
                    <p className="text-sm font-semibold text-white">
                      {t(item.value)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-neutral-200 bg-white">
        <div className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-8 sm:px-6 lg:grid-cols-3 lg:px-8">
          <FeatureBlock
            icon={<ShieldCheck className="size-5" aria-hidden="true" />}
            title={t("Catalog Jelas")}
            description={t("Lihat foto unit, kode motor, harga weekday, dan harga weekend sebelum memilih.")}
          />
          <FeatureBlock
            icon={<Gauge className="size-5" aria-hidden="true" />}
            title={t("Pilih Sesuai Kebutuhan")}
            description={t("Cari berdasarkan kategori, brand, kode unit, atau kapasitas mesin.")}
          />
          <FeatureBlock
            icon={<MapPin className="size-5" aria-hidden="true" />}
            title={t("Area Pemakaian")}
            description={t("Informasi area dan catatan rental ditampilkan pada detail kendaraan.")}
          />
        </div>
      </section>

      <section className="bg-[#f5f5f5]">
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#15803d]">
                {t("Catalog Kendaraan")}
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-normal text-[#0a0a0a]">
                {t("Pilihan unit terbaru")}
              </h2>
            </div>
            <Button
              type="button"
              variant="outline"
              className="w-fit border-neutral-200 bg-white"
              onClick={() => navigate('/motor')}
            >
              {t("Lihat Semua")}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {featuredCatalogs.length ? (
              featuredCatalogs.map((catalog) => (
                <button
                  type="button"
                  key={catalog.id}
                  className="overflow-hidden rounded-lg border border-neutral-200 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  onClick={() =>
                    catalog.apiId
                      ? navigate(`/motor/${catalog.apiId}`)
                      : navigate('/motor')
                  }
                >
                  <div className="bg-neutral-900" style={{ aspectRatio: '4 / 3' }}>
                    {catalog.image ? (
                      <img
                        src={catalog.image}
                        alt={catalog.name}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-[#22c55e] px-2 py-1 text-xs font-semibold uppercase text-[#0a0a0a]">
                        {catalog.category}
                      </span>
                      <span className="text-xs font-semibold text-neutral-500">
                        {catalog.code}
                      </span>
                    </div>
                    <h3 className="mt-3 line-clamp-2 text-base font-semibold leading-6 text-[#0a0a0a]">
                      {catalog.name}
                    </h3>
                    <div className="mt-3"><AvailabilityBadge status={catalog.status} /></div>
                    <p className="mt-3 text-sm font-semibold text-[#15803d]">
                      {catalog.price}
                    </p>
                  </div>
                </button>
              ))
            ) : (
              <div className="rounded-lg border border-neutral-200 bg-white p-5 text-sm text-neutral-500 md:col-span-2 lg:col-span-4">
                {t("Catalog akan tampil setelah backend dan database aktif.")}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

type FeatureBlockProps = {
  icon: React.ReactNode
  title: string
  description: string
}

function FeatureBlock({ icon, title, description }: FeatureBlockProps) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-5">
      <div className="grid size-10 place-items-center rounded-lg bg-[#22c55e]/10 text-[#15803d]">
        {icon}
      </div>
      <h3 className="mt-4 text-lg font-semibold tracking-normal text-[#0a0a0a]">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-6 text-neutral-500">{description}</p>
    </div>
  )
}
