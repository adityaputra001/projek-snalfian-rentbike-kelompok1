import { useLanguage } from '@/i18n/languageContext'
import { useMemo, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Bike,
  FolderOpen,
  ListFilter,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react'
import type { CatalogMotorcycle } from '@/data/catalogData'
import { Button } from '@/components/ui/button'
import { CatalogSection } from '@/components/catalog/CatalogSection'
import { useMotorcycleCatalogs } from '@/hooks/useMotorcycleCatalogs'
import { motorcycleStatuses } from '@/data/motorcycleStatus'
import { filterCatalogs } from '@/lib/filterCatalogs'

export function Motor() {
  const { t, language } = useLanguage()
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
    () => filterCatalogs(motorcycles, searchKeyword, selectedCategory, selectedStatus),
    [motorcycles, searchKeyword, selectedCategory, selectedStatus],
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
      <section className="rounded-lg border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <div className="grid size-12 place-items-center rounded-lg bg-[#22c55e]/10 text-[#15803d]">
              <Bike className="size-6" aria-hidden="true" />
            </div>
            <h2 className="mt-6 text-3xl font-semibold tracking-normal text-[#0a0a0a]">
              {t('Available units')}
            </h2>
            <p className="mt-3 text-sm leading-6 text-neutral-500">
              {t('Catalog availability intro')}
            </p>
          </div>

          <div className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-[#f5f5f5] p-4 text-sm text-neutral-600 lg:max-w-sm">
            <div>
              <div className="flex items-center gap-2 font-semibold text-[#0a0a0a]">
                <FolderOpen className="size-4" aria-hidden="true" />
                <span>{t("Upload folder")}</span>
              </div>
              <p className="mt-2 leading-6">
                {t("Foto katalog baru tersimpan melalui backend pada folder upload dan path gambar tersimpan di database.")}
              </p>
            </div>
            <Button
              type="button"
              className="h-10 bg-[#22c55e] text-[#0a0a0a] hover:bg-[#16a34a]"
              onClick={openNewCatalogForm}
            >
              <Plus className="size-4" aria-hidden="true" />
              {t("New Catalog")}
            </Button>
          </div>
        </div>
      </section>

      {successMessage ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          {t(successMessage)}
        </div>
      ) : null}

      {error ? (
        <div className="flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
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

      {isLoading ? (
        <div className="rounded-lg border border-neutral-200 bg-white p-5 text-sm text-neutral-500 shadow-sm">
          {t("Loading catalog from database...")}
        </div>
      ) : null}

      <section className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          <label className="relative block min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchKeyword}
              placeholder={t("Cari kendaraan, kode unit, brand, atau kategori...")}
              className="h-11 w-full rounded-lg border border-neutral-200 bg-neutral-50 pl-10 pr-10 text-sm text-[#0a0a0a] outline-none transition placeholder:text-neutral-400 focus:border-[#22c55e] focus:bg-white focus:ring-2 focus:ring-[#22c55e]/20"
              onChange={(event) => setSearchKeyword(event.target.value)}
            />
            {searchKeyword ? (
              <button
                type="button"
                className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-neutral-500 transition hover:bg-neutral-200 hover:text-[#0a0a0a]"
                aria-label={t("Clear search")}
                onClick={() => setSearchKeyword('')}
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </label>

          <div className="flex min-w-fit items-center gap-2 text-sm font-semibold text-[#0a0a0a]">
            <ListFilter className="size-4 text-[#15803d]" aria-hidden="true" />
            <span>{t("Category")}</span>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={
                selectedCategory === 'ALL'
                  ? 'h-9 rounded-lg border border-[#22c55e] bg-[#22c55e] px-3 text-sm font-semibold text-[#0a0a0a]'
                  : 'h-9 rounded-lg border border-neutral-200 bg-white px-3 text-sm font-medium text-neutral-600 transition hover:border-[#22c55e] hover:text-[#15803d]'
              }
              onClick={() => setSelectedCategory('ALL')}
            >
              {t("All")}
            </button>
            {categories.map((category) => (
              <button
                type="button"
                key={category}
                className={
                  selectedCategory === category
                    ? 'h-9 rounded-lg border border-[#22c55e] bg-[#22c55e] px-3 text-sm font-semibold text-[#0a0a0a]'
                    : 'h-9 rounded-lg border border-neutral-200 bg-white px-3 text-sm font-medium text-neutral-600 transition hover:border-[#22c55e] hover:text-[#15803d]'
                }
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="min-w-fit rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-sm font-medium text-neutral-600">
            {filteredMotorcycles.length} {t("kendaraan")}
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-3 border-t border-neutral-100 pt-4 sm:flex-row sm:flex-wrap sm:items-center">
          <label className="flex flex-wrap items-center gap-3 text-sm font-semibold text-neutral-800">
            {t('Unit availability')}
            <select value={selectedStatus} onChange={event => setSelectedStatus(event.target.value)} className="h-10 max-w-full rounded-lg border border-neutral-200 bg-white px-3 font-medium text-neutral-700 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20">
              <option value="ALL">{t('All statuses')}</option>
              {motorcycleStatuses.map(status => <option key={status} value={status}>{t(`Availability ${status}`)}</option>)}
            </select>
          </label>
          <Button type="button" variant="outline" className="w-fit sm:ml-auto" disabled={isLoading} onClick={refresh}>
            <RefreshCw className="size-4" aria-hidden="true" />{t('Refresh availability')}
          </Button>
        </div>
        <p className="mt-3 text-xs leading-6 text-neutral-500">{t('Current status only')}</p>
        {lastChecked ? <p className="mt-1 text-xs text-neutral-500">{t('Last checked')}: {new Intl.DateTimeFormat(language === 'id' ? 'id-ID' : 'en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Jakarta' }).format(lastChecked)} WIB</p> : null}
      </section>

      {!isLoading && !error && !filteredMotorcycles.length ? <p className="rounded-lg border border-neutral-200 bg-white p-5 text-sm text-neutral-500">{t('No units match')}</p> : null}
      <CatalogSection
        title={selectedCategory === 'ALL' ? t("Motorcycles") : selectedCategory}
        description={t("Catalog yang tampil berasal dari database dan bisa dikelola dari website.")}
        motorcycles={filteredMotorcycles}
        onViewDetail={openCatalogDetail}
        onEdit={openEditCatalogForm}
      />
    </div>
  )
}
