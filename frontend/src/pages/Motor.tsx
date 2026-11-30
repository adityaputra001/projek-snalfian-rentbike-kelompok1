import { useLanguage } from '@/i18n/languageContext'
import { lazy, Suspense, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react'
import type { CatalogMotorcycle } from '@/data/catalogData'
import { Button } from '@/components/ui/button'
import { CatalogSection } from '@/components/catalog/CatalogSection'
import { Skeleton } from '@/components/ui/skeleton'
import { useMotorcycleCatalogs } from '@/hooks/useMotorcycleCatalogs'
import { motorcycleStatuses } from '@/data/motorcycleStatus'
import { filterCatalogs } from '@/lib/filterCatalogs'
import { useAdmin } from '@/auth/adminContext'

const CategoryFilter = lazy(() => import('@/components/catalog/CategoryFilter').then(module => ({ default: module.CategoryFilter })))

export function Motor() {
  const { t, language } = useLanguage()
  const { user } = useAdmin()
  const isAdmin = Boolean(user && !user.mustChangePassword)
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const { catalogs: motorcycles, isLoading, error, lastChecked, refresh } = useMotorcycleCatalogs()
  const successMessage =
    typeof location.state === 'object' &&
    location.state &&
    'message' in location.state
      ? String(location.state.message)
      : ''
  const [selectedCategory, setSelectedCategory] = useState('ALL')
  const [selectedStatus, setSelectedStatus] = useState('ALL')
  const searchKeyword = searchParams.get('search') || ''
  function setSearchKeyword(value: string) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      if (value) next.set('search', value)
      else next.delete('search')
      return next
    }, { replace: true })
  }

  const categories = useMemo(
    () =>
      Array.from(new Set(motorcycles.map((motorcycle) => motorcycle.category)))
        .filter(Boolean)
        .sort((firstCategory, secondCategory) =>
          firstCategory.localeCompare(secondCategory),
        ),
    [motorcycles],
  )
  const filteredMotorcycles = useMemo(
    () => filterCatalogs(motorcycles, searchKeyword, categories.includes(selectedCategory) ? selectedCategory : 'ALL', selectedStatus),
    [motorcycles, searchKeyword, categories, selectedCategory, selectedStatus],
  )

  function openNewCatalogForm() {
    navigate('/motor/new')
  }

  function openEditCatalogForm(catalog: CatalogMotorcycle) {
    if (catalog.apiId) {
      navigate(`/motor/${catalog.apiId}/edit`)
    }
  }

  function openCatalogDetail(catalog: CatalogMotorcycle) {
    if (catalog.apiId) {
      navigate(`/motor/${catalog.apiId}`)
    }
  }

  return (
    <div className="space-y-6">
      <section className="border-b border-neutral-200 pb-6 pt-2 sm:pb-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <h1 className="text-3xl font-semibold tracking-tight text-neutral-950 sm:text-4xl">
              {t('Available units')}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-600">
              {t('Catalog availability intro')}
            </p>
          </div>

          {isAdmin ? <div className="flex shrink-0 flex-wrap gap-3">
            <Link to="/motor/manage" className="inline-flex min-h-11 items-center rounded-lg border border-neutral-400 bg-white px-4 text-sm font-semibold">{t('Manage all units')}</Link>
            <Button
              type="button"
              variant="outline"
              className="w-fit border-neutral-400 bg-white"
              onClick={openNewCatalogForm}
            >
              <Plus className="size-4" aria-hidden="true" />
              {t("New Catalog")}
            </Button>
          </div> : null}
        </div>
      </section>

      {successMessage ? (
        <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {t(successMessage)}
        </div>
      ) : null}

      {error ? (
        <div role="alert" className="flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
          <span>{t(error)} {lastChecked ? t('Availability stale warning') : ''}</span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="w-fit border-red-200 bg-white text-red-700"
            disabled={isLoading}
            onClick={refresh}
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            {t("Retry")}
          </Button>
        </div>
      ) : null}

      {isLoading && lastChecked ? <p role="status" className="text-sm text-neutral-600">{t('Refreshing availability')}</p> : null}

      <section aria-label={t('Catalog filters')} className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-5">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,16rem)]">
          <label className="relative block min-w-0 flex-1">
            <span className="mb-2 block text-sm font-semibold">{t('Cari motor')}</span>
            <span className="relative block">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
              aria-hidden="true"
            />
            <input
              name="search"
              type="search"
              value={searchKeyword}
              placeholder={t("Cari kendaraan, kode unit, brand, atau kategori...")}
              className="h-12 w-full rounded-lg border border-neutral-500 bg-white pl-10 pr-12 text-base text-neutral-950"
              onChange={(event) => setSearchKeyword(event.target.value)}
            />
            {searchKeyword ? (
              <button
                type="button"
                className="absolute right-1 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-md text-neutral-600 transition hover:bg-neutral-100"
                aria-label={t("Clear search")}
                onClick={() => setSearchKeyword('')}
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : null}
            </span>
          </label>

          <Suspense fallback={<div><span className="mb-2 block text-sm font-semibold">{t('Category')}</span><Skeleton className="h-12" /></div>}>
            <CategoryFilter categories={categories} value={selectedCategory} onChange={setSelectedCategory} disabled={isLoading && !lastChecked} />
          </Suspense>

        </div>
        <div className="mt-4 flex flex-col gap-3 border-t border-neutral-100 pt-4 sm:flex-row sm:flex-wrap sm:items-center">
          <label className="flex flex-wrap items-center gap-3 text-sm font-semibold text-neutral-800">
            {t('Unit availability')}
            <select name="availability" value={selectedStatus} onChange={event => setSelectedStatus(event.target.value)} className="h-11 max-w-full rounded-lg border border-neutral-500 bg-white px-3 font-medium text-neutral-700">
              <option value="ALL">{t('All statuses')}</option>
              {motorcycleStatuses.map(status => <option key={status} value={status}>{t(`Availability ${status}`)}</option>)}
            </select>
          </label>
          {searchKeyword || selectedCategory !== 'ALL' || selectedStatus !== 'ALL' ? <Button type="button" variant="ghost" onClick={() => { setSearchKeyword(''); setSelectedCategory('ALL'); setSelectedStatus('ALL') }}>{t('Reset filters')}</Button> : null}
          <Button type="button" variant="outline" className="w-fit sm:ml-auto" disabled={isLoading} onClick={refresh}>
            <RefreshCw className="size-4" aria-hidden="true" />{t('Refresh availability')}
          </Button>
        </div>
        <p className="mt-3 text-xs leading-6 text-neutral-600">{t('Status date hint')}</p>
        {lastChecked ? <p className="mt-1 text-xs text-neutral-500">{t('Last checked')}: {new Intl.DateTimeFormat(language === 'id' ? 'id-ID' : 'en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Jakarta' }).format(lastChecked)} WIB</p> : null}
      </section>

      {!isLoading && !error && !filteredMotorcycles.length ? <p className="rounded-lg border border-neutral-200 bg-white p-5 text-sm text-neutral-500">{t('No units match')}</p> : null}
      <CatalogSection
        title={categories.includes(selectedCategory) ? selectedCategory : t('Catalog results')}
        description={t('Catalog results description')}
        motorcycles={filteredMotorcycles}
        isLoading={isLoading && !lastChecked}
        onViewDetail={openCatalogDetail}
        onEdit={isAdmin ? openEditCatalogForm : undefined}
      />
    </div>
  )
}
