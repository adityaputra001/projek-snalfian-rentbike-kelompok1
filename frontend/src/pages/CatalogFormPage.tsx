import { useLanguage } from '@/i18n/languageContext'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Bike } from 'lucide-react'
import { NewCatalogForm } from '@/components/catalog/NewCatalogForm'
import { Button } from '@/components/ui/button'
import type { CatalogMotorcycle } from '@/data/catalogData'
import { getMotorcycleCatalogById } from '@/services/motorcycleApi'

export function CatalogFormPage() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const { id } = useParams()
  const catalogId = id ? Number(id) : null
  const isEditMode = id !== undefined
  const isValidId = catalogId !== null && /^\d+$/.test(id || '') && Number.isInteger(catalogId) && catalogId > 0 && catalogId <= 2147483647
  const [catalog, setCatalog] = useState<CatalogMotorcycle | null>(null)
  const [isLoading, setIsLoading] = useState(isEditMode)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadCatalog() {
      setCatalog(null)
      setError('')
      if (!isEditMode) {
        setIsLoading(false)
        return
      }
      if (!isValidId || catalogId === null) {
        setError('ID catalog tidak valid.')
        setIsLoading(false)
        return
      }

      try {
        setIsLoading(true)
        const selectedCatalog = await getMotorcycleCatalogById(catalogId)

        if (isMounted) {
          setCatalog(selectedCatalog)
          setError('')
        }
      } catch (loadError) {
        if (isMounted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Gagal mengambil data catalog.',
          )
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadCatalog()

    return () => {
      isMounted = false
    }
  }, [catalogId, isEditMode, isValidId])

  function goBackToCatalog() {
    navigate('/motor')
  }

  function handleSaved() {
    navigate('/motor', {
      state: {
        message: isEditMode
          ? 'Catalog berhasil diperbarui.'
          : 'Catalog berhasil disimpan.',
      },
      replace: true,
    })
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
              {isEditMode ? t("Edit Motorcycle Catalog") : t("New Motorcycle Catalog")}
            </h2>
            <p className="mt-3 text-sm leading-6 text-neutral-500">
              {isEditMode
                ? t("Ubah data, harga, deskripsi, dan foto catalog dari halaman khusus agar daftar motor tetap rapi.")
                : t("Tambahkan catalog motor baru dari halaman khusus dan simpan datanya ke database.")}
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-fit border-neutral-200 bg-white"
            onClick={goBackToCatalog}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {t("Back to Catalog")}
          </Button>
        </div>
      </section>

      {isLoading ? (
        <div className="rounded-lg border border-neutral-200 bg-white p-5 text-sm text-neutral-500 shadow-sm">
          {t("Loading catalog data...")}
        </div>
      ) : null}

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {t(error)}
        </div>
      ) : null}

      {!isLoading && !error && (!isEditMode || (isValidId && catalog?.apiId === catalogId)) ? (
        <NewCatalogForm
          key={isEditMode ? catalog?.apiId : 'new'}
          catalog={isEditMode ? catalog : null}
          onCancel={goBackToCatalog}
          onSaved={handleSaved}
        />
      ) : null}
    </div>
  )
}
