import { useLanguage } from '@/i18n/languageContext'
import {
  ArrowUpRight,
  Clock,
  Copy,
  MapPin,
  Navigation,
  Route,
  MessageCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { rentalInformation } from '@/data/rentalInformation'
import { cn } from '@/lib/utils'

export function Location() {
  const { t } = useLanguage()
  const latitude = '-6.155460195913338'
  const longitude = '106.5510140161736'
  const coordinates = `${latitude}, ${longitude}`
  const mapsUrl =
    'https://www.google.com/maps/place/Snalfiann+Rentbike+(Sewa+Motor+Tangerang)/@-6.1562675,106.5479105,16.25z/data=!4m6!3m5!1s0x2e69fff1c9ce3a7f:0x9e018c74219d1895!8m2!3d-6.1556784!4d106.5510633!16s%2Fg%2F11p5rkkw33?entry=ttu'
  const embedUrl = `https://www.google.com/maps?q=${latitude},${longitude}&z=17&output=embed`

  async function copyCoordinates() {
    await navigator.clipboard.writeText(coordinates)
  }

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-lg border border-neutral-200 bg-[#0a0a0a] text-white shadow-sm">
        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(420px,1.1fr)] lg:p-10">
          <div className="flex flex-col justify-between gap-8">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[#22c55e]">
                {t("Rental Location")}
              </p>
              <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-normal sm:text-5xl">
                Snalfiann Rentbike Tangerang
              </h2>
              <p className="mt-5 max-w-xl text-sm leading-7 text-neutral-300">
                {t("Gunakan peta interaktif untuk melihat titik rental, memperbesar area sekitar, atau membuka rute langsung melalui Google Maps.")}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <InfoBox
                icon={<MapPin className="size-4" aria-hidden="true" />}
                label={t("Area")}
                value="Tangerang"
              />
              <InfoBox
                icon={<Navigation className="size-4" aria-hidden="true" />}
                label={t("Koordinat")}
                value={coordinates}
              />
              <InfoBox
                icon={<Route className="size-4" aria-hidden="true" />}
                label={t("Akses")}
                value={t("Buka rute via Maps")}
              />
              <InfoBox
                icon={<Clock className="size-4" aria-hidden="true" />}
                label={t('Operating hours')}
                value={`${rentalInformation.openingTime} – ${rentalInformation.closingTime} WIB`}
              />
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-white/10 bg-white shadow-lg">
            <iframe
              title={t("Lokasi Snalfiann Rentbike Tangerang")}
              src={embedUrl}
              className="h-[420px] w-full border-0"
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="grid size-10 place-items-center rounded-lg bg-[#22c55e]/10 text-[#15803d]">
              <MapPin className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-xl font-semibold tracking-normal text-[#0a0a0a]">
                {t("Snalfiann Rentbike (Sewa Motor Tangerang)")}
              </h3>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-[#15803d]">{t('Full address')}</p>
              <address className="mt-1 max-w-2xl text-sm not-italic leading-7 text-neutral-700">
                {rentalInformation.address}
              </address>
              <p className="mt-2 text-sm leading-6 text-neutral-500">
                {t("Koordinat titik rental:")} {coordinates}{t(". Pastikan cek rute dan kondisi perjalanan sebelum datang ke lokasi.")}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-white p-4 shadow-sm sm:flex-row lg:flex-col">
          <a
            href={rentalInformation.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: 'outline' }), 'h-11 border-neutral-200 bg-white')}
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            {t('Contact via WhatsApp')}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
          <Button
            type="button"
            className="h-11 bg-[#22c55e] text-[#0a0a0a] hover:bg-[#16a34a]"
            onClick={() => window.open(mapsUrl, '_blank', 'noopener,noreferrer')}
          >
            <ArrowUpRight className="size-4" aria-hidden="true" />
            {t("Buka Google Maps")}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-11 border-neutral-200 bg-white"
            onClick={copyCoordinates}
          >
            <Copy className="size-4" aria-hidden="true" />
            {t("Salin Koordinat")}
          </Button>
        </div>
      </section>
    </div>
  )
}

type InfoBoxProps = {
  icon: React.ReactNode
  label: string
  value: string
}

function InfoBox({ icon, label, value }: InfoBoxProps) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/10 p-4 backdrop-blur">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase text-[#22c55e]">
        {icon}
        <span>{label}</span>
      </div>
      <p className="mt-2 break-words text-sm font-semibold text-white">{value}</p>
    </div>
  )
}
