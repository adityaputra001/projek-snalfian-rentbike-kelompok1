import { MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '@/i18n/languageContext'
import { buttonVariants } from '@/components/ui/button-variants'
import { PageHeading } from '@/components/layout/PageHeading'
import { rentalInformation } from '@/data/rentalInformation'
import { cn } from '@/lib/utils'

const services = [
  { title: 'Flexible rental periods', items: ['Service daily', 'Service weekly', 'Service monthly'] },
  { title: 'Special occasions', items: ['Service touring', 'Service event', 'Service production', 'Service wedding'] },
  { title: 'Motorcycle delivery', items: ['Service airport', 'Service hotel', 'Service door to door'] },
] as const

export function Information() {
  const { language, t } = useLanguage()
  const money = (value: number) => new Intl.NumberFormat(language === 'id' ? 'id-ID' : 'en-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value)

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeading title={t('Rental information title')} description={t('Rental information intro')} actions={
        <a href={rentalInformation.whatsappUrl} target="_blank" rel="noopener noreferrer" className={buttonVariants()}><MessageCircle className="size-4" aria-hidden="true" />{t('Contact via WhatsApp')}</a>
      } />
      <dl className="flex flex-wrap gap-x-12 gap-y-4 text-sm">
        <div><dt className="text-neutral-600">{t('Operating hours')}</dt><dd className="mt-1 font-semibold">{rentalInformation.openingTime} – {rentalInformation.closingTime} WIB</dd></div>
        <div><dt className="text-neutral-600">{t('Rental admin')}</dt><dd className="mt-1 font-semibold">{rentalInformation.phone}</dd></div>
      </dl>
      <section className="grid gap-5 md:grid-cols-2" aria-label={t('Before renting')}>
        <article className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-7">
          <h2 className="text-xl font-semibold tracking-tight">{t('Rental documents')}</h2>
          <p className="mt-2 text-sm leading-6 text-neutral-600">{t('Rental documents intro')}</p>
          <ul className="mt-5 grid grid-cols-2 gap-3">{rentalInformation.documents.map(document => <li key={document} className="rounded-lg bg-neutral-100 px-4 py-3 text-sm font-semibold">{document}</li>)}</ul>
          <p className="mt-4 text-sm leading-6 text-neutral-600">{t('Confirm document requirements')}</p>
        </article>
        <article className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-7">
          <h2 className="text-xl font-semibold tracking-tight">{t('Rental deposit')}</h2>
          <p className="mt-4 text-sm text-neutral-600">{t('Typical deposit')}</p>
          <p className="mt-1 break-words text-3xl font-semibold tabular-nums">{money(rentalInformation.typicalDeposit)}</p>
          <p className="mt-4 text-sm leading-7 text-neutral-600">{t('Deposit varies by motorcycle')}</p>
          <div className="mt-5 border-t border-neutral-200 pt-5">
            <h3 className="font-semibold">{t('Vehicle as deposit')}</h3>
            <p className="mt-2 text-sm leading-7 text-neutral-600">{t('Vehicle deposit confirmation')}</p>
          </div>
        </article>
      </section>
      <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-7">
        <h2 className="text-xl font-semibold tracking-tight">{t('Area Pemakaian')}</h2>
        <p className="mt-3 font-semibold">{rentalInformation.serviceArea}</p>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-neutral-600">{t('Outside area surcharge')}</p>
      </section>
      <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-7">
        <h2 className="text-xl font-semibold tracking-tight">{t('Delivery policy')}</h2>
        <p className="mt-3 font-semibold">{t('Free delivery distance', { distance: rentalInformation.freeDeliveryKm })}</p>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-neutral-600">{t('Delivery distance policy', { distance: rentalInformation.freeDeliveryKm })}</p>
      </section>
      <section aria-labelledby="rental-policy-heading">
        <h2 id="rental-policy-heading" className="text-2xl font-semibold tracking-tight">{t('Rental terms')}</h2>
        <dl className="mt-4 divide-y divide-neutral-200 rounded-xl border border-neutral-200 bg-white">
          <div className="grid gap-3 p-5 sm:grid-cols-[180px_minmax(0,1fr)] sm:p-7"><dt className="font-semibold">{t('Cancellation')}</dt><dd><p className="text-lg font-semibold">{t('Cancellation H-1')}</p><p className="mt-2 text-sm leading-7 text-neutral-600">{t('Cancellation policy')}</p></dd></div>
          <div className="grid gap-3 p-5 sm:grid-cols-[180px_minmax(0,1fr)] sm:p-7"><dt className="font-semibold">{t('Late returns')}</dt><dd><p className="text-lg font-semibold tabular-nums">{money(rentalInformation.lateFeePerHour)} / {t('per hour unit')}</p><p className="mt-2 text-sm leading-7 text-neutral-600">{t('Late return policy')}</p></dd></div>
          <div className="grid gap-3 p-5 sm:grid-cols-[180px_minmax(0,1fr)] sm:p-7"><dt className="font-semibold">{t('Rental extensions')}</dt><dd><ol className="list-decimal space-y-3 pl-5 text-sm leading-6 text-neutral-600 marker:font-semibold"><li>{t('Extension contact first')}</li><li>{t('Extension pay first')}</li><li>{t('Extension duration')}</li></ol></dd></div>
        </dl>
      </section>
      <section aria-labelledby="company-profile-heading" className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-7">
        <h2 id="company-profile-heading" className="text-2xl font-semibold tracking-tight">{t('About us')}</h2>
        <h3 className="mt-4 text-lg font-semibold">{t('Premium motorcycle rental in Tangerang')}</h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-neutral-600">{t('Company profile description')}</p>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-neutral-600">{t('Company service values')}</p>
        <h3 className="mt-7 text-lg font-semibold">{t('Our services')}</h3>
        <div className="mt-4 grid gap-6 border-t border-neutral-200 pt-5 sm:grid-cols-2 lg:grid-cols-3">{services.map(service => <div key={service.title}><h4 className="font-semibold">{t(service.title)}</h4><ul className="mt-3 list-disc space-y-2 pl-4 text-sm leading-6 text-neutral-600">{service.items.map(item => <li key={item}>{t(item)}</li>)}</ul></div>)}</div>
        <p className="mt-5 text-sm leading-6 text-neutral-600">{t('Service arrangements contact')}</p>
      </section>
      <div className="flex flex-col justify-between gap-4 border-t border-neutral-200 pt-6 sm:flex-row sm:items-center">
        <p className="max-w-xl text-sm leading-6 text-neutral-600">{t('Ask admin about rental')}</p>
        <Link to="/motor" className={cn(buttonVariants({ variant: 'outline' }), 'w-fit border-neutral-400 bg-white')}>{t('Lihat Catalog Motor')}</Link>
      </div>
    </div>
  )
}
