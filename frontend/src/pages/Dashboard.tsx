import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { useLanguage } from '@/i18n/languageContext'
import { Button } from '@/components/ui/button'
import { CatalogCard } from '@/components/catalog/CatalogCard'
import { useMotorcycleCatalogs } from '@/hooks/useMotorcycleCatalogs'
import { HomeGallery } from '@/components/catalog/HomeGallery'
import { CatalogGridSkeleton } from '@/components/catalog/CatalogSkeleton'
import { Skeleton } from '@/components/ui/skeleton'
import { rentalInformation } from '@/data/rentalInformation'

export function Dashboard() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [searchKeyword, setSearchKeyword] = useState('')
  const { catalogs, isLoading, error, refresh } = useMotorcycleCatalogs()
  const featured = catalogs.slice(0, 3)
  const photos = useMemo(() => {
    const seen = new Set<string>()
    return catalogs.flatMap(unit => {
      const src = unit.images[0]
      if (!src || seen.has(src)) return []
      seen.add(src)
      return [{ src, name: unit.name }]
    }).slice(0, 8)
  }, [catalogs])

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const keyword = searchKeyword.trim()
    navigate(keyword ? `/motor?search=${encodeURIComponent(keyword)}` : '/motor')
  }

  return (
    <div className="space-y-8 sm:space-y-10">
      <section className="rounded-xl border border-neutral-200 bg-white">
        <div className="grid items-center gap-8 p-5 sm:p-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
          <div>
            <p className="text-sm font-medium text-[#166534]">{rentalInformation.serviceArea}</p>
            <h1 className="mt-4 max-w-xl text-[clamp(2.25rem,4.5vw,4rem)] font-semibold leading-[1.08] tracking-tight text-neutral-950">{t('Home rental heading')}</h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-neutral-600">{t('Home rental description')}</p>
            <form className="mt-7" onSubmit={submitSearch}>
              <label htmlFor="home-motorcycle-search" className="mb-2 block text-sm font-semibold">{t('Cari motor')}</label>
              <div className="flex flex-col gap-2 min-[440px]:flex-row">
                <div className="relative min-w-0 flex-1">
                  <Search className="pointer-events-none absolute left-3 top-3.5 size-5 text-neutral-500" aria-hidden="true" />
                  <input id="home-motorcycle-search" type="search" value={searchKeyword} placeholder={t('Model search example')} className="h-12 w-full rounded-lg border border-neutral-500 bg-white pl-10 pr-3 text-base" onChange={event => setSearchKeyword(event.target.value)} />
                </div>
                <Button type="submit" className="h-12 px-5">{t('Cari Kendaraan')}</Button>
              </div>
            </form>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
              <Link to="/motor" className="inline-flex min-h-11 items-center underline decoration-neutral-300 underline-offset-4 hover:text-[#166534]">{t('Lihat Catalog Motor')}</Link>
              <Link to="/information" className="inline-flex min-h-11 items-center text-neutral-600 underline decoration-neutral-300 underline-offset-4 hover:text-[#166534]">{t('Informasi Rental')}</Link>
            </div>
            <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4 border-t border-neutral-200 pt-5 text-sm">
              <div><dt className="text-neutral-600">{t('Sewa')}</dt><dd className="mt-1 font-medium">{t('Rental periods compact')}</dd></div>
              <div><dt className="text-neutral-600">{t('Operating hours')}</dt><dd className="mt-1 font-medium">08.00 - 22.00 WIB</dd></div>
            </dl>
          </div>
          {isLoading && !catalogs.length ? <div role="status" aria-busy="true" aria-label={t('Loading units')}><span className="sr-only">{t('Loading units')}</span><Skeleton className="aspect-[4/3] w-full rounded-xl lg:aspect-[1.05/1]" /></div> : <HomeGallery photos={photos} />}
        </div>
      </section>
      <section>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div><h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{t('Pilihan unit terbaru')}</h2><p className="mt-2 max-w-xl text-sm leading-6 text-neutral-600">{t('Home inventory description')}</p></div>
          <Link to="/motor" className="inline-flex min-h-11 items-center rounded-lg border border-neutral-400 bg-white px-4 text-sm font-semibold hover:border-neutral-800">{t('View full catalog')}</Link>
        </div>
        {error ? <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800"><p>{t('Gagal mengambil katalog dari database.')}</p><Button variant="outline" disabled={isLoading} onClick={refresh}>{t('Retry')}</Button></div> : null}
        {isLoading && !catalogs.length ? <CatalogGridSkeleton label={t('Loading units')} count={3} /> : null}
        {!isLoading && !error && !catalogs.length ? <p className="rounded-lg border border-neutral-200 bg-white p-6 text-neutral-600">{t('No catalog units yet')}</p> : null}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map(catalog => <CatalogCard key={catalog.id} motorcycle={catalog} onViewDetail={unit => navigate(`/motor/${unit.apiId}`)} />)}
        </div>
      </section>
    </div>
  )
}
