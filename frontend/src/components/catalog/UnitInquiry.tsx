import { MessageCircle } from 'lucide-react'
import type { CatalogMotorcycle } from '@/data/catalogData'
import { rentalInformation } from '@/data/rentalInformation'
import { useLanguage } from '@/i18n/languageContext'
import { buttonVariants } from '@/components/ui/button-variants'
import { cn } from '@/lib/utils'

export function UnitInquiry({ motorcycle }: { motorcycle: Pick<CatalogMotorcycle, 'name' | 'code'> }) {
  const { t } = useLanguage()
  const url = new URL(rentalInformation.whatsappUrl)
  url.searchParams.set('text', t('Unit inquiry message', {
    name: motorcycle.name,
    code: motorcycle.code,
  }))

  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-5">
      <a
        href={url.toString()}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(buttonVariants(), 'w-full gap-2 px-5')}
      >
        <MessageCircle className="size-5" aria-hidden="true" />
        {t('Ask about this unit')}
      </a>
      <p className="mt-3 text-sm leading-6 text-neutral-600">{t('Unit inquiry help')}</p>
      <ul className="mt-4 list-disc space-y-2 border-t border-neutral-200 pl-4 pt-4 text-sm leading-6 text-neutral-600">
        <li>{t('Delivery distance policy', { distance: rentalInformation.freeDeliveryKm })}</li>
        <li>{t('Outside area surcharge')}</li>
      </ul>
    </div>
  )
}
