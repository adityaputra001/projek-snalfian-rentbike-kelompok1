import { useLanguage } from '@/i18n/languageContext'
import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useId,
  useRef,
  useMemo,
  useState,
} from 'react'
import { ImagePlus, Save, Star, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import {
  createMotorcycleCatalog,
  getMotorcycleCatalogs,
  getMotorcycleModelReferences,
  type NewMotorcycleCatalogPayload,
  updateMotorcycleCatalog,
} from '@/services/motorcycleApi'
import type { CatalogMotorcycle } from '@/data/catalogData'
import { cn } from '@/lib/utils'
import { isActiveMotorcycleStatus, motorcycleStatuses } from '@/data/motorcycleStatus'
import { displayServiceArea } from '@/lib/serviceArea'
import { AvailabilityBadge } from './AvailabilityBadge'
import { applyModelReference, buildModelReferences, findModelReference, getModelVariantLabel, normalizeModel } from '@/data/motorcycleModels'
import type { AutoValues, MotorcycleModelReference } from '@/data/motorcycleModels'

type NewCatalogFormProps = {
  catalog?: CatalogMotorcycle | null
  onCancel: () => void
  onSaved: (catalog: CatalogMotorcycle) => void
}

type SelectedImage = {
  file: File
  previewUrl: string
}

type ExistingImage = {
  id: number
  imageUrl: string
  isCover: boolean
}

const initialForm = {
  status: 'AVAILABLE',
  name: '',
  brand: '',
  model: '',
  category: '',
  year: '',
  engineCc: '',
  code: '',
  pricePerDay: '',
  weekendPrice: '',
  deposit: '',
  description: '',
  usageMode: '',
  serviceArea: '',
  note: '',
}

function getInitialForm(catalog?: CatalogMotorcycle | null) {
  if (!catalog) {
    return initialForm
  }

  return {
    status: isActiveMotorcycleStatus(catalog.status) ? catalog.status : '',
    name: catalog.name,
    brand: catalog.brand || '',
    model: catalog.model || '',
    category: catalog.category,
    year: catalog.year ? String(catalog.year) : '',
    engineCc: catalog.engineCc ? String(catalog.engineCc) : '',
    code: catalog.code,
    pricePerDay: catalog.pricePerDayValue
      ? String(catalog.pricePerDayValue)
      : '',
    weekendPrice: catalog.weekendPriceValue
      ? String(catalog.weekendPriceValue)
      : '',
    deposit: catalog.depositValue != null ? String(catalog.depositValue) : '',
    description: catalog.descriptionText || '',
    usageMode: catalog.usageMode || '',
    serviceArea: catalog.serviceArea || '',
    note: catalog.note || '',
  }
}

export function NewCatalogForm({
  catalog,
  onCancel,
  onSaved,
}: NewCatalogFormProps) {
  const { t } = useLanguage()
  const isEditMode = Boolean(catalog?.apiId)
  const [form, setForm] = useState(() => getInitialForm(catalog))
  const [savedCatalogs, setSavedCatalogs] = useState<CatalogMotorcycle[]>([])
  const [manufacturerModels, setManufacturerModels] = useState<MotorcycleModelReference[]>([])
  const [referenceLoadFailed, setReferenceLoadFailed] = useState(false)
  const [referencesLoading, setReferencesLoading] = useState(true)
  const [selectedReference, setSelectedReference] = useState<MotorcycleModelReference | null>(null)
  const autoValues = useRef<AutoValues>({})
  const references = useMemo(() => buildModelReferences(savedCatalogs, manufacturerModels), [savedCatalogs, manufacturerModels])
  const modelQuery = normalizeModel(form.model)
  const suggestions = modelQuery.length >= 2 ? references.filter(reference =>
    [reference.brand + reference.model, reference.model, ...reference.aliases].some(value => normalizeModel(value).includes(modelQuery)),
  ) : []
  const [existingImages, setExistingImages] = useState<ExistingImage[]>(() =>
    catalog?.imageItems?.map((image) => ({ ...image })) || [],
  )
  const [images, setImages] = useState<SelectedImage[]>([])
  const [coverIndex, setCoverIndex] = useState(0)
  const [coverExistingImageId, setCoverExistingImageId] = useState<
    number | null
  >(() => {
    const coverImage = catalog?.imageItems?.find((image) => image.isCover)

    return coverImage?.id || catalog?.imageItems?.[0]?.id || null
  })
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const imagesRef = useRef<SelectedImage[]>([])

  useEffect(() => {
    const controller = new AbortController()
    const catalogRequest = getMotorcycleCatalogs(controller.signal).then(catalogs => {
      if (!controller.signal.aborted) setSavedCatalogs(catalogs)
    }).catch(() => {
      if (!controller.signal.aborted) setReferenceLoadFailed(true)
    })
    const modelRequest = getMotorcycleModelReferences(controller.signal).then(models => {
      if (!controller.signal.aborted) setManufacturerModels(models)
    }).catch(() => {
      if (!controller.signal.aborted) setReferenceLoadFailed(true)
    })
    void Promise.all([catalogRequest, modelRequest]).then(() => {
      if (!controller.signal.aborted) setReferencesLoading(false)
    })
    return () => controller.abort()
  }, [])

  function updateModel(value: string, reference = findModelReference(references, value)) {
    const result = applyModelReference(form, value, reference, autoValues.current)
    autoValues.current = result.auto
    setForm(result.form)
    setSelectedReference(reference)
  }

  useEffect(() => {
    imagesRef.current = images
  }, [images])

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((image) => URL.revokeObjectURL(image.previewUrl))
    }
  }, [])

  function updateField(field: keyof typeof initialForm, value: string) {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }))
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.target.files || [])
    const invalidFile = selectedFiles.find(
      (file) => !['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type),
    )

    if (invalidFile) {
      setError('Gunakan gambar JPEG, PNG, WebP, atau GIF.')
      event.target.value = ''
      return
    }

    if (images.length + existingImages.length + selectedFiles.length > 8) {
      setError('Maksimal 8 foto per katalog.')
      event.target.value = ''
      return
    }
    if (selectedFiles.some(file => file.size > 5 * 1024 * 1024)) {
      setError('Ukuran setiap foto maksimal 5 MiB.')
      event.target.value = ''
      return
    }
    const nextImages = selectedFiles.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }))

    setImages((currentImages) => [...currentImages, ...nextImages])
    setError('')
    event.target.value = ''
  }

  function removeImage(index: number) {
    setImages((currentImages) => {
      const removedImage = currentImages[index]
      URL.revokeObjectURL(removedImage.previewUrl)

      return currentImages.filter((image) => image !== removedImage)
    })
    setCoverIndex((currentIndex) => {
      if (index === currentIndex) return 0
      if (index < currentIndex) return currentIndex - 1

      return currentIndex
    })
  }

  function removeExistingImage(imageId: number) {
    setExistingImages((currentImages) => {
      const nextImages = currentImages.filter((image) => image.id !== imageId)

      if (coverExistingImageId === imageId) {
        setCoverExistingImageId(nextImages[0]?.id || null)
      }

      return nextImages
    })
  }

  function setNewImageAsCover(index: number) {
    setCoverIndex(index)
    setCoverExistingImageId(null)
  }

  function validateForm() {
    if (!isActiveMotorcycleStatus(form.status)) return 'Confirm the unit condition and choose an active status'
    if (!form.name.trim()) return 'Nama motor wajib diisi.'
    if (!form.category.trim()) return 'Kategori katalog wajib diisi.'
    if (!form.code.trim()) return 'Kode unit wajib diisi.'
    if (!form.pricePerDay.trim()) return 'Harga Senin - Kamis wajib diisi.'
    if (!form.weekendPrice.trim()) return 'Harga Jumat - Minggu wajib diisi.'
    if (!form.brand.trim()) return 'Brand wajib diisi.'
    if (!form.model.trim()) return 'Model wajib diisi.'
    if (!form.engineCc.trim()) return 'CC motor wajib diisi.'
    if (images.length + existingImages.length === 0) {
      return 'Minimal upload satu gambar motor.'
    }
    for (const field of ['pricePerDay', 'weekendPrice', 'deposit', 'engineCc', 'year'] as const) {
      const value = form[field].trim()
      if (!value && (field === 'deposit' || field === 'year')) continue
      const number = Number(value)
      const integer = field === 'engineCc' || field === 'year'
      const max = field === 'year' ? 9999 : integer ? 2147483647 : 9999999999.99
      if (!/^\d+(\.\d{1,2})?$/.test(value) || !Number.isFinite(number) || number > max || (field === 'deposit' ? number < 0 : number <= 0) || (integer && !Number.isInteger(number))) {
        return `${field}: masukkan angka yang valid${integer ? ' dan bulat' : ''}.`
      }
    }

    return ''
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const validationMessage = validateForm()

    if (validationMessage) {
      setError(validationMessage)
      return
    }

    const payload: NewMotorcycleCatalogPayload = {
      ...form,
      model: selectedReference?.model || form.model,
      coverIndex,
      images: images.map((image) => image.file),
      keepImageIds: existingImages.map((image) => image.id),
      coverExistingImageId,
    }

    try {
      setIsSaving(true)
      setError('')
      const savedCatalog =
        isEditMode && catalog?.apiId
          ? await updateMotorcycleCatalog(catalog.apiId, payload)
          : await createMotorcycleCatalog(payload)
      onSaved(savedCatalog)
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Catalog gagal disimpan.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section className="rounded-lg border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-col gap-3 border-b border-neutral-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#0a0a0a]">
            {isEditMode ? t("Edit Motorcycle Catalog") : t("New Motorcycle Catalog")}
          </h1>
          <p className="mt-2 text-sm leading-6 text-neutral-500">
            {isEditMode
              ? t("Perbaiki data katalog motor yang sudah tersimpan di database.")
              : t("Tambahkan katalog motor baru dengan data dan foto yang akan tersimpan ke database.")}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="w-fit border-neutral-200 bg-white"
          onClick={onCancel}
        >
          <X className="size-4" aria-hidden="true" />
          {t("Cancel")}
        </Button>
      </div>

      <form noValidate className="mt-6 space-y-6" onSubmit={handleSubmit}>
        <div className="space-y-3 rounded-lg border border-green-100 bg-green-50/50 p-4 sm:p-5">
          <Field
            label={t('Model')}
            value={form.model}
            placeholder={t('Model autofill placeholder')}
            onChange={updateModel}
          />
          <p className="text-sm leading-6 text-neutral-600">{t('Model autofill help')}</p>
          {referencesLoading ? <div role="status" aria-busy="true"><span className="sr-only">{t('Loading model references')}</span><div aria-hidden="true" className="grid gap-2 sm:grid-cols-2"><Skeleton className="h-14" /><Skeleton className="h-14" /></div></div> : null}
          {suggestions.length > 0 ? (
            <ul aria-label={t('Model suggestions')} className="grid max-h-72 gap-2 overflow-y-auto p-1 sm:grid-cols-2">
              {suggestions.map(reference => (
                <li key={reference.id}>
                  <button type="button" aria-pressed={selectedReference?.id === reference.id} onClick={() => updateModel(reference.model, reference)} className={cn('flex min-h-14 w-full items-center justify-between gap-3 rounded-lg border bg-white px-3 py-2.5 text-left text-sm transition hover:border-green-500 focus-visible:outline-2 focus-visible:outline-green-500', selectedReference?.id === reference.id ? 'border-green-500 bg-green-50 text-green-900' : 'border-neutral-200 text-neutral-800')}>
                    <span className="min-w-0">
                      <span className="block font-semibold">{reference.brand} {reference.model}</span>
                      {getModelVariantLabel(reference) ? <span className="mt-0.5 block text-xs text-neutral-500">{getModelVariantLabel(reference)}</span> : null}
                    </span>
                    <span className="shrink-0 rounded-md bg-neutral-100 px-2 py-1 text-xs font-medium tabular-nums text-neutral-600">{reference.engineCc} CC</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          {selectedReference ? (
            <p role="status" className="text-sm leading-6 text-[#15803d]">
              {t('Model autofilled', { brand: selectedReference.brand, cc: selectedReference.engineCc })}{' '}
              {getModelVariantLabel(selectedReference) ? <span>{getModelVariantLabel(selectedReference)}{' '}</span> : null}
              <a href={selectedReference.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">{t(selectedReference.source === 'manufacturer' ? 'Manufacturer reference' : 'Saved catalog reference')}</a>
            </p>
          ) : null}
          {referenceLoadFailed ? <p className="text-xs leading-6 text-neutral-500">{t('Catalog references unavailable')}</p> : null}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-[#0a0a0a]">{t('Unit availability')}</span>
            {isEditMode && !isActiveMotorcycleStatus(catalog?.status) ? <span className="block space-y-2 text-sm text-neutral-700"><AvailabilityBadge status={catalog?.status || null} /><span className="block">{t('Legacy status confirmation')}</span></span> : null}
            <select name="status" value={form.status} onChange={event => updateField('status', event.target.value)} className="h-11 w-full rounded-lg border border-neutral-500 bg-white px-3 text-sm">
              <option value="" disabled>{t('Choose confirmed status')}</option>
              {motorcycleStatuses.map(status => <option key={status} value={status}>{t(`Availability ${status}`)}</option>)}
            </select>
          </label>
          <Field
            label={t("Nama / Judul Motor")}
            value={form.name}
            placeholder=""
            onChange={(value) => updateField('name', value)}
          />
          <Field
            label={t("Kode Unit")}
            value={form.code}
            placeholder=""
            onChange={(value) => updateField('code', value)}
          />
          <Field
            label={t("Kategori Catalog")}
            value={form.category}
            placeholder=""
            onChange={(value) => updateField('category', value.toUpperCase())}
          />
          <Field
            label={t("Brand")}
            value={form.brand}
            placeholder=""
            onChange={(value) => updateField('brand', value)}
          />
          <Field
            label={t("Tahun")}
            value={form.year}
            placeholder=""
            type="number"
            onChange={(value) => updateField('year', value)}
          />
          <Field
            label={t("CC / Kapasitas Mesin")}
            value={form.engineCc}
            placeholder=""
            type="number"
            onChange={(value) => updateField('engineCc', value)}
          />
          <Field
            label={t("Harga Senin - Kamis")}
            value={form.pricePerDay}
            placeholder=""
            type="number"
            onChange={(value) => updateField('pricePerDay', value)}
          />
          <Field
            label={t("Harga Jumat - Minggu")}
            value={form.weekendPrice}
            placeholder=""
            type="number"
            onChange={(value) => updateField('weekendPrice', value)}
          />
          <Field
            label={t("Deposit")}
            value={form.deposit}
            placeholder=""
            type="number"
            onChange={(value) => updateField('deposit', value)}
          />
          <Field
            label={t("Mode / Kategori Penggunaan")}
            value={displayServiceArea(form.usageMode)}
            placeholder={t("")}
            onChange={(value) => updateField('usageMode', value)}
          />
          <Field
            label={t("Area Pemakaian")}
            value={displayServiceArea(form.serviceArea)}
            placeholder={t('Service area example')}
            onChange={(value) => updateField('serviceArea', value)}
          />
        </div>

        <TextAreaField
          label={t("Deskripsi Motor")}
          value={displayServiceArea(form.description)}
          placeholder={t("deskripsi motor.")}
          onChange={(value) => updateField('description', value)}
        />
        <TextAreaField
          label={t("Catatan Tambahan")}
          value={displayServiceArea(form.note)}
          placeholder={t("(Luar JAKARTA ada biaya tambahan)")}
          onChange={(value) => updateField('note', value)}
        />

        <div className="space-y-3">
          <label
            htmlFor="motorcycle-images"
            className="block text-sm font-semibold text-[#0a0a0a]"
          >
            {t("Foto Motor")}
          </label>

          {isEditMode && existingImages.length ? (
            <div className="space-y-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
              <p className="text-sm font-medium text-[#0a0a0a]">
                {t("Foto yang sedang dipakai")}
              </p>
              <p className="text-sm leading-6 text-neutral-600">
                {t("Foto dengan label Cover Utama akan tampil paling depan di card katalog.")}
              </p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {existingImages.map((image, index) => (
                  <div
                    key={image.id}
                    className="overflow-hidden rounded-lg border border-neutral-200 bg-white"
                  >
                    <div className="aspect-[4/3] bg-neutral-100">
                      <img
                        src={image.imageUrl}
                        alt={`${catalog?.name || form.name} ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 p-3">
                      <Button
                        type="button"
                        size="sm"
                        variant={
                          coverExistingImageId === image.id
                            ? 'default'
                            : 'outline'
                        }
                        className={cn(
                          'h-8',
                          coverExistingImageId === image.id &&
                            'bg-[#22c55e] text-[#0a0a0a] hover:bg-[#16a34a]',
                        )}
                        onClick={() => setCoverExistingImageId(image.id)}
                      >
                        <Star className="size-3.5" aria-hidden="true" />
                        {t("Cover Utama")}
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        className="border-neutral-200 text-red-600 hover:bg-red-50"
                        aria-label={t('Remove photo', { number: index + 1 })}
                        onClick={() => removeExistingImage(image.id)}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-sm leading-6 text-neutral-600">
                {t("Hapus foto yang tidak ingin dipakai. Upload foto baru jika ingin menambahkan atau mengganti foto katalog.")}
              </p>
            </div>
          ) : null}

          <label
            htmlFor="motorcycle-images"
            className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-neutral-300 bg-neutral-50 px-4 py-6 text-center transition hover:border-[#22c55e] hover:bg-[#22c55e]/10"
          >
            <ImagePlus className="size-8 text-[#15803d]" aria-hidden="true" />
            <span className="mt-3 text-sm font-semibold text-[#0a0a0a]">
              {isEditMode ? t("Upload foto baru") : t("Upload multiple images")}
            </span>
            <span className="mt-1 text-xs text-neutral-500">
              {t("JPG, PNG, WebP, GIF. Maksimal 8 foto, masing-masing 5 MiB.")}
            </span>
          </label>
          <input
            id="motorcycle-images"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            onChange={handleImageChange}
          />

          {images.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {images.map((image, index) => (
                <div
                  key={image.previewUrl}
                  className="overflow-hidden rounded-lg border border-neutral-200 bg-white"
                >
                  <div className="aspect-[4/3] bg-neutral-100">
                    <img
                      src={image.previewUrl}
                      alt={image.file.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 p-3">
                    <Button
                      type="button"
                      size="sm"
                      variant={
                        coverExistingImageId === null && coverIndex === index
                          ? 'default'
                          : 'outline'
                      }
                      className={cn(
                        'h-8',
                        coverExistingImageId === null &&
                          coverIndex === index &&
                          'bg-[#22c55e] text-[#0a0a0a] hover:bg-[#16a34a]',
                      )}
                      onClick={() => setNewImageAsCover(index)}
                    >
                      <Star className="size-3.5" aria-hidden="true" />
                      {t("Cover Utama")}
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      className="border-neutral-200 text-red-600 hover:bg-red-50"
                      aria-label={t('Remove photo', { number: index + 1 })}
                      onClick={() => removeImage(index)}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {error ? (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {t(error)}
          </div>
        ) : null}

        <div className="flex flex-col-reverse gap-3 border-t border-neutral-200 pt-5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="border-neutral-200 bg-white"
            onClick={onCancel}
          >
            {t("Cancel")}
          </Button>
          <Button
            type="submit"
            disabled={isSaving}
            className="px-5"
          >
            <Save className="size-4" aria-hidden="true" />
            {isSaving
              ? t("Saving...")
              : isEditMode
                ? t("Update Catalog")
                : t("Save Catalog")}
          </Button>
        </div>
      </form>
    </section>
  )
}

type FieldProps = {
  label: string
  value: string
  placeholder: string
  type?: string
  onChange: (value: string) => void
}

function Field({
  label,
  value,
  placeholder,
  type = 'text',
  onChange,
}: FieldProps) {
  const fieldId = useId()
  return (
    <label className="block space-y-2">
      <span className="text-sm font-semibold text-[#0a0a0a]">{label}</span>
      <input
        id={fieldId}
        type={type}
        min={type === 'number' ? 0 : undefined}
        step={type === 'number' ? 'any' : undefined}
        value={value}
        placeholder={placeholder}
        className="h-11 w-full rounded-lg border border-neutral-500 bg-white px-3 text-sm text-neutral-950 placeholder:text-neutral-500"
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  )
}

type TextAreaFieldProps = Omit<FieldProps, 'type'>

function TextAreaField({
  label,
  value,
  placeholder,
  onChange,
}: TextAreaFieldProps) {
  const fieldId = useId()
  return (
    <label className="block space-y-2">
      <span className="text-sm font-semibold text-[#0a0a0a]">{label}</span>
      <textarea
        id={fieldId}
        value={value}
        placeholder={placeholder}
        rows={4}
        className="w-full resize-y rounded-lg border border-neutral-500 bg-white px-3 py-3 text-sm leading-6 text-neutral-950 placeholder:text-neutral-500"
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  )
}
