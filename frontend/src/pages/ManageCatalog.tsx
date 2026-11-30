import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useLanguage } from '@/i18n/languageContext'
import { useMotorcycleCatalogs } from '@/hooks/useMotorcycleCatalogs'
import { isActiveMotorcycleStatus } from '@/data/motorcycleStatus'
import { AvailabilityBadge } from '@/components/catalog/AvailabilityBadge'
import { CatalogFormSkeleton } from '@/components/catalog/CatalogSkeleton'
import { PageHeading } from '@/components/layout/PageHeading'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/components/ui/button-variants'
import { filterCatalogs } from '@/lib/filterCatalogs'

export function ManageCatalog() {
  const { t } = useLanguage()
  const { catalogs, isLoading, error, refresh } = useMotorcycleCatalogs(true)
  const [search, setSearch] = useState('')
  const [legacyOnly, setLegacyOnly] = useState(false)
  const results = filterCatalogs(catalogs, search).filter(unit => !legacyOnly || !isActiveMotorcycleStatus(unit.status))
  return (
    <div className="space-y-6">
      <PageHeading title={t('Manage all units')} description={t('Legacy review help')} actions={<Link to="/motor" className={buttonVariants({ variant: 'outline' })}>{t('Back to Catalog')}</Link>} />
      <div className="space-y-4 rounded-xl border border-neutral-200 bg-white p-4 sm:p-6">
        <label className="block space-y-2"><span className="text-sm font-semibold">{t('Cari motor')}</span><input type="search" name="manage-search" value={search} onChange={event => setSearch(event.target.value)} className="h-12 w-full rounded-lg border border-neutral-500 px-3 text-base" /></label>
        <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={legacyOnly} onChange={event => setLegacyOnly(event.target.checked)} className="size-5" />{t('Only units needing review')}</label>
        <Button variant="outline" onClick={refresh} disabled={isLoading}>{t('Refresh availability')}</Button>
      </div>
      {error ? <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">{t(error)}<Button variant="outline" className="ml-3" onClick={refresh} disabled={isLoading}>{t('Retry')}</Button></div> : null}
      {isLoading && !catalogs.length ? <CatalogFormSkeleton label={t('Loading catalog data...')} /> : null}
      {!isLoading && !error && !results.length ? <p>{t('No units match')}</p> : null}
      <ul className="space-y-3">{results.map(unit => <li key={unit.id} className="flex min-w-0 flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-2"><p className="break-words font-semibold">{unit.code || t('Code not set')} · {unit.name}</p><AvailabilityBadge status={unit.status} />{!isActiveMotorcycleStatus(unit.status) ? <p className="text-sm text-neutral-600">{t('Hidden from public catalog')}</p> : null}</div>
        <Link to={`/motor/${unit.apiId}/edit`} className={buttonVariants({ variant: 'outline' })}>{t('Review and edit')}</Link>
      </li>)}</ul>
    </div>
  )
}
