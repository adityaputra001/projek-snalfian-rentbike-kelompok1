import { useLanguage } from '@/i18n/languageContext'
import { ArrowUpRight, Banknote, CalendarX2, Clock, FileCheck2, MapPin, MessageCircle, Timer, CalendarPlus, ArrowRight, Bike, Camera, Truck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonVariants } from '@/components/ui/button-variants'
import { rentalInformation } from '@/data/rentalInformation'
import { cn } from '@/lib/utils'

const services = [
  { title: 'Flexible rental periods', icon: Bike, items: ['Service daily', 'Service weekly', 'Service monthly'] },
  { title: 'Special occasions', icon: Camera, items: ['Service touring', 'Service event', 'Service production', 'Service wedding'] },
  { title: 'Motorcycle delivery', icon: Truck, items: ['Service airport', 'Service hotel', 'Service door to door'] },
] as const

export function Information() {
  const { language, t } = useLanguage()
  const money = (value: number) => new Intl.NumberFormat(language === 'id' ? 'id-ID' : 'en-ID', {
    style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
  }).format(value)

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-lg border border-neutral-800 bg-[#0a0a0a] text-white shadow-sm">
        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:p-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#22c55e]">{t('Rental guide')}</p>
            <h1 className="mt-4 text-3xl font-semibold leading-tight sm:text-4xl">{t('Rental information title')}</h1>
            <p className="mt-4 text-sm leading-7 text-neutral-300">{t('Rental information intro')}</p>
          </div>
          <div className="space-y-4 rounded-lg border border-white/10 bg-white/5 p-5">
            <div className="flex gap-3">
              <Clock className="mt-0.5 size-5 shrink-0 text-[#22c55e]" aria-hidden="true" />
              <div>
                <h2 className="text-xs font-medium text-neutral-400">{t('Operating hours')}</h2>
                <p className="mt-1 text-lg font-semibold">{rentalInformation.openingTime} – {rentalInformation.closingTime} WIB</p>
              </div>
            </div>
            <div className="flex gap-3 border-t border-white/10 pt-4">
              <MessageCircle className="mt-0.5 size-5 shrink-0 text-[#22c55e]" aria-hidden="true" />
              <div>
                <h2 className="text-xs font-medium text-neutral-400">{t('Rental admin')}</h2>
                <a href={rentalInformation.whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-2 font-semibold hover:text-[#22c55e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-green-500">
                  {rentalInformation.phone}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                  <span className="sr-only">{t('Contact via WhatsApp')}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2" aria-label={t('Before renting')}>
        <article className="rounded-lg border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-5 grid size-11 place-items-center rounded-lg bg-green-50 text-[#15803d]">
            <FileCheck2 className="size-5" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-semibold text-[#0a0a0a]">{t('Rental documents')}</h2>
          <p className="mt-2 text-sm leading-6 text-neutral-500">{t('Rental documents intro')}</p>
          <ul className="mt-5 grid grid-cols-2 gap-3">
            {rentalInformation.documents.map(document => (
              <li key={document} className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 text-sm font-semibold text-neutral-800">{document}</li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-6 text-neutral-500">{t('Confirm document requirements')}</p>
        </article>

        <article className="rounded-lg border border-green-200 bg-green-50/60 p-6 shadow-sm sm:p-8">
          <div className="mb-5 grid size-11 place-items-center rounded-lg bg-white text-[#15803d]">
            <Banknote className="size-5" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-semibold text-[#0a0a0a]">{t('Rental deposit')}</h2>
          <p className="mt-4 text-sm text-neutral-600">{t('Typical deposit')}</p>
          <p className="mt-1 break-words text-3xl font-semibold text-[#15803d]">{money(rentalInformation.typicalDeposit)}</p>
          <p className="mt-4 text-sm leading-7 text-neutral-600">{t('Deposit varies by motorcycle')}</p>
        </article>
      </section>

      <section className="flex flex-col gap-4 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm sm:flex-row sm:p-8">
        <div className="grid size-11 shrink-0 place-items-center rounded-lg bg-green-50 text-[#15803d]">
          <MapPin className="size-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-[#0a0a0a]">{t('Area Pemakaian')}</h2>
          <p className="mt-3 text-sm font-semibold tracking-wide text-[#15803d]">{rentalInformation.serviceArea}</p>
          <p className="mt-1 text-sm text-neutral-500">Jakarta, Bogor, Depok, Tangerang, Bekasi</p>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-neutral-600">{t('Outside area surcharge')}</p>
        </div>
      </section>

      <section aria-labelledby="rental-policy-heading" className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#15803d]">{t('During your rental')}</p>
          <h2 id="rental-policy-heading" className="mt-2 text-2xl font-semibold text-[#0a0a0a]">{t('Rental terms')}</h2>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <article className="rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
            <CalendarX2 className="size-5 text-[#15803d]" aria-hidden="true" />
            <h3 className="mt-4 text-lg font-semibold text-[#0a0a0a]">{t('Cancellation')}</h3>
            <p className="mt-3 text-2xl font-semibold text-[#15803d]">{t('Cancellation H-1')}</p>
            <p className="mt-3 text-sm leading-7 text-neutral-600">{t('Cancellation policy')}</p>
          </article>
          <article className="rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
            <Timer className="size-5 text-[#15803d]" aria-hidden="true" />
            <h3 className="mt-4 text-lg font-semibold text-[#0a0a0a]">{t('Late returns')}</h3>
            <p className="mt-3 text-2xl font-semibold text-[#15803d]">{money(rentalInformation.lateFeePerHour)}<span className="text-sm font-medium text-neutral-500"> / {t('per hour unit')}</span></p>
            <p className="mt-3 text-sm leading-7 text-neutral-600">{t('Late return policy')}</p>
          </article>
          <article className="rounded-lg border border-neutral-200 bg-white p-6 shadow-sm">
            <CalendarPlus className="size-5 text-[#15803d]" aria-hidden="true" />
            <h3 className="mt-4 text-lg font-semibold text-[#0a0a0a]">{t('Rental extensions')}</h3>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-6 text-neutral-600 marker:font-semibold marker:text-[#15803d]">
              <li>{t('Extension contact first')}</li>
              <li>{t('Extension pay first')}</li>
              <li>{t('Extension duration')}</li>
            </ol>
          </article>
        </div>
      </section>

      <section aria-labelledby="company-profile-heading" className="rounded-lg border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#15803d]">{t('About us')}</p>
          <h2 id="company-profile-heading" className="mt-2 text-2xl font-semibold text-[#0a0a0a]">{t('Premium motorcycle rental in Tangerang')}</h2>
          <p className="mt-4 text-sm leading-7 text-neutral-600">{t('Company profile description')}</p>
          <p className="mt-3 text-sm leading-7 text-neutral-600">{t('Company service values')}</p>
        </div>
        <h3 className="mt-8 text-lg font-semibold text-[#0a0a0a]">{t('Our services')}</h3>
        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          {services.map(service => (
            <article key={service.title} className="rounded-lg border border-neutral-200 bg-neutral-50 p-5">
              <service.icon className="size-5 text-[#15803d]" aria-hidden="true" />
              <h4 className="mt-4 font-semibold text-[#0a0a0a]">{t(service.title)}</h4>
              <ul className="mt-3 list-disc space-y-2 pl-4 text-sm leading-6 text-neutral-600 marker:text-[#15803d]">
                {service.items.map(item => <li key={item}>{t(item)}</li>)}
              </ul>
            </article>
          ))}
        </div>
        <p className="mt-4 text-sm leading-6 text-neutral-500">{t('Service arrangements contact')}</p>
      </section>

      <section className="flex flex-col gap-5 rounded-lg border border-neutral-200 bg-white p-6 shadow-sm sm:p-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[#0a0a0a]">{t('Questions before renting')}</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-neutral-500">{t('Ask admin about rental')}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
          <Link to="/motor" className={cn(buttonVariants({ variant: 'outline' }), 'border-neutral-200 bg-white')}>
            {t('Lihat Catalog Motor')}<ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <a href={rentalInformation.whatsappUrl} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants(), 'bg-[#22c55e] text-[#0a0a0a] hover:bg-[#16a34a]')}>
            <MessageCircle className="size-4" aria-hidden="true" />{t('Contact via WhatsApp')}<ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  )
}
