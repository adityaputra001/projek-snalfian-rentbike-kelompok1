import { useState } from 'react'
import { Copy, MessageCircle, Navigation } from 'lucide-react'
import { useLanguage } from '@/i18n/languageContext'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { PageHeading } from '@/components/layout/PageHeading'
import { rentalInformation } from '@/data/rentalInformation'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'

export function Location() {
  const { t } = useLanguage()
  const [copyMessage, setCopyMessage] = useState('')
  const [mapLoaded, setMapLoaded] = useState(false)
  const coordinates = '-6.155460195913338, 106.5510140161736'
  const mapsUrl = 'https://www.google.com/maps/place/Snalfiann+Rentbike+(Sewa+Motor+Tangerang)/@-6.1562675,106.5479105,16.25z/data=!4m6!3m5!1s0x2e69fff1c9ce3a7f:0x9e018c74219d1895!8m2!3d-6.1556784!4d106.5510633!16s%2Fg%2F11p5rkkw33?entry=ttu'
  const embedUrl = `https://www.google.com/maps?q=${coordinates.replace(' ', '')}&z=17&output=embed`

  async function copyCoordinates() {
    try {
      await navigator.clipboard.writeText(coordinates)
      setCopyMessage('Coordinates copied')
    } catch { setCopyMessage('Coordinates copy failed') }
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeading title={t('Rental Location')} description={t('Gunakan peta interaktif untuk melihat titik rental, memperbesar area sekitar, atau membuka rute langsung melalui Google Maps.')} />
      <section className="grid gap-6 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
        <div className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-7">
          <h2 className="text-xl font-semibold tracking-tight">Snalfiann Rentbike Tangerang</h2>
          <h3 className="mt-6 text-sm font-semibold">{t('Full address')}</h3>
          <address className="mt-2 text-sm not-italic leading-7 text-neutral-600">{rentalInformation.address}</address>
          <dl className="mt-6 grid gap-5 border-t border-neutral-200 pt-5 text-sm sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <div><dt className="text-neutral-600">{t('Operating hours')}</dt><dd className="mt-1 font-semibold">{rentalInformation.openingTime} - {rentalInformation.closingTime} WIB</dd></div>
            <div><dt className="text-neutral-600">{t('Area Pemakaian')}</dt><dd className="mt-1 font-semibold">{rentalInformation.serviceArea}</dd></div>
          </dl>
          <div className="mt-6 flex flex-col gap-3">
            <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants(), 'w-full')}><Navigation className="size-4" aria-hidden="true" />{t('Buka Google Maps')}</a>
            <a href={rentalInformation.whatsappUrl} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ variant: 'outline' }), 'w-full border-neutral-400 bg-white')}><MessageCircle className="size-4" aria-hidden="true" />{t('Contact via WhatsApp')}</a>
          </div>
          <details className="mt-6 border-t border-neutral-200 pt-2">
            <summary className="min-h-11 py-3 text-sm font-medium">{t('Koordinat')}</summary>
            <p className="mt-2 break-words text-sm leading-6 text-neutral-600">{coordinates}</p>
            <Button type="button" variant="outline" className="mt-3 border-neutral-400 bg-white" onClick={() => void copyCoordinates()}><Copy className="size-4" aria-hidden="true" />{t('Salin Koordinat')}</Button>
          </details>
          {copyMessage ? <p role="status" className="mt-3 text-sm leading-6 text-neutral-700">{t(copyMessage)}</p> : null}
        </div>
        <div aria-busy={!mapLoaded} className="relative min-w-0 overflow-hidden rounded-xl border border-neutral-200 bg-white">
          {!mapLoaded ? <div role="status" className="pointer-events-none absolute inset-0"><span className="sr-only">{t('Loading map')}</span><Skeleton className="h-full rounded-none" /></div> : null}
          <iframe onLoad={() => setMapLoaded(true)} title={t('Lokasi Snalfiann Rentbike Tangerang')} src={embedUrl} width="800" height="600" className="h-80 w-full border-0 sm:h-[420px] lg:h-full lg:min-h-[420px]" loading="lazy" allowFullScreen referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </section>
    </div>
  )
}
