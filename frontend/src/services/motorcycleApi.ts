import type { CatalogMotorcycle } from '@/data/catalogData'
import type { MotorcycleModelReference } from '@/data/motorcycleModels'
import { isActiveMotorcycleStatus, parseMotorcycleStatus } from '@/data/motorcycleStatus'
import { adminFetch } from './adminApi'
import { availableFirst } from '@/lib/filterCatalogs'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'

export async function getMotorcycleModelReferences(signal?: AbortSignal): Promise<MotorcycleModelReference[]> {
  const response = await fetch(`${API_BASE_URL}/api/motorcycles/models`, { signal, cache: 'no-store' })
  if (!response.ok) throw new Error('Failed to load motorcycle models')
  const result = await response.json() as ApiResponse<(Omit<MotorcycleModelReference, 'id' | 'source'> & { id: number })[]>
  return result.data.map(model => ({ ...model, id: `manufacturer-${model.id}`, source: 'manufacturer' as const }))
}

type ApiMotorcycleImage = {
  id: number
  imageUrl: string
  isCover: boolean
  sortOrder: number
}

type ApiMotorcycle = {
  status: string
  id: number
  name: string
  brand: string
  model: string
  category: string | null
  year: number | null
  engineCc: number
  code: string | null
  pricePerDay: number
  weekendPrice: number
  deposit: number | null
  description: string | null
  usageMode: string | null
  serviceArea: string | null
  note: string | null
  imageUrl: string | null
  images: ApiMotorcycleImage[]
}

type ApiResponse<T> = {
  status: string
  data: T
  message?: string
}

export type NewMotorcycleCatalogPayload = {
  status: string
  name: string
  brand: string
  model: string
  category: string
  year: string
  engineCc: string
  code: string
  pricePerDay: string
  weekendPrice: string
  deposit: string
  description: string
  usageMode: string
  serviceArea: string
  note: string
  coverIndex: number
  images: File[]
  keepImageIds?: number[]
  coverExistingImageId?: number | null
}

export type UpdateMotorcycleCatalogPayload = NewMotorcycleCatalogPayload

function formatPrice(value: number | null) {
  if (!value) {
    return '-'
  }

  return `Rp. ${new Intl.NumberFormat('id-ID').format(value)},-`
}

function buildImageUrl(imageUrl: string) {
  if (imageUrl.startsWith('http') || imageUrl.startsWith('/images')) {
    return imageUrl
  }

  return `${API_BASE_URL}${imageUrl}`
}

function buildDescription(motorcycle: ApiMotorcycle) {
  return [
    motorcycle.description,
    motorcycle.usageMode,
    motorcycle.deposit
      ? `Deposit ${formatPrice(motorcycle.deposit)}`
      : null,
    motorcycle.serviceArea,
    motorcycle.note,
  ].filter(Boolean) as string[]
}

export function mapApiMotorcycleToCatalog(
  motorcycle: ApiMotorcycle,
): CatalogMotorcycle {
  const imageUrls = motorcycle.images.map((image) =>
    buildImageUrl(image.imageUrl),
  )
  const imageItems = motorcycle.images.map((image) => ({
    id: image.id,
    imageUrl: buildImageUrl(image.imageUrl),
    isCover: image.isCover,
  }))

  return {
    id: `db-${motorcycle.id}`,
    apiId: motorcycle.id,
    status: parseMotorcycleStatus(motorcycle.status),
    category: motorcycle.category || motorcycle.model || motorcycle.brand,
    name: motorcycle.name,
    brand: motorcycle.brand,
    model: motorcycle.model,
    year: motorcycle.year,
    engineCc: motorcycle.engineCc,
    code: motorcycle.code || '',
    pricePerDayValue: motorcycle.pricePerDay,
    weekendPriceValue: motorcycle.weekendPrice,
    depositValue: motorcycle.deposit,
    descriptionText: motorcycle.description || '',
    usageMode: motorcycle.usageMode,
    serviceArea: motorcycle.serviceArea,
    note: motorcycle.note,
    weekdayPrice: formatPrice(motorcycle.pricePerDay),
    weekendPrice: formatPrice(motorcycle.weekendPrice),
    images:
      imageUrls.length > 0
        ? imageUrls
        : motorcycle.imageUrl
          ? [buildImageUrl(motorcycle.imageUrl)]
          : [],
    imageItems,
    description: buildDescription(motorcycle),
  }
}

export async function getMotorcycleCatalogs(signal?: AbortSignal, { managed = false } = {}) {
  const response = managed
    ? await adminFetch('/api/motorcycles/manage', { signal, cache: 'no-store' })
    : await fetch(`${API_BASE_URL}/api/motorcycles`, { signal, cache: 'no-store' })
  const result = (await response.json()) as ApiResponse<ApiMotorcycle[]>

  if (!response.ok) {
    throw new Error(result.message || 'Failed to load motorcycle catalogs')
  }

  return availableFirst(result.data
    .filter((motorcycle) => managed || (motorcycle.code?.trim() && isActiveMotorcycleStatus(motorcycle.status)))
    .map(mapApiMotorcycleToCatalog))
}

export async function getMotorcycleCatalogById(id: number, managed = false) {
  const catalogs = await getMotorcycleCatalogs(undefined, { managed })
  const catalog = catalogs.find((motorcycle) => motorcycle.apiId === id)

  if (!catalog) {
    throw new Error('Catalog tidak ditemukan.')
  }

  return catalog
}

export async function createMotorcycleCatalog(
  payload: NewMotorcycleCatalogPayload,
) {
  const formData = new FormData()

  formData.append('name', payload.name)
  formData.append('status', payload.status)
  formData.append('brand', payload.brand)
  formData.append('model', payload.model)
  formData.append('category', payload.category)
  formData.append('year', payload.year)
  formData.append('engineCc', payload.engineCc)
  formData.append('code', payload.code)
  formData.append('pricePerDay', payload.pricePerDay)
  formData.append('weekendPrice', payload.weekendPrice)
  formData.append('deposit', payload.deposit)
  formData.append('description', payload.description)
  formData.append('usageMode', payload.usageMode)
  formData.append('serviceArea', payload.serviceArea)
  formData.append('note', payload.note)
  formData.append('coverIndex', String(payload.coverIndex))
  formData.append('keepImageIds', JSON.stringify(payload.keepImageIds || []))
  formData.append(
    'coverExistingImageId',
    payload.coverExistingImageId ? String(payload.coverExistingImageId) : '',
  )

  payload.images.forEach((image) => {
    formData.append('images', image)
  })

  const response = await adminFetch('/api/motorcycles', {
    method: 'POST',
    body: formData,
  })
  const result = (await response.json()) as ApiResponse<ApiMotorcycle>

  if (!response.ok) {
    throw new Error(result.message || 'Failed to save motorcycle catalog')
  }

  return mapApiMotorcycleToCatalog(result.data)
}

export async function updateMotorcycleCatalog(
  id: number,
  payload: UpdateMotorcycleCatalogPayload,
) {
  const formData = new FormData()

  formData.append('name', payload.name)
  formData.append('status', payload.status)
  formData.append('brand', payload.brand)
  formData.append('model', payload.model)
  formData.append('category', payload.category)
  formData.append('year', payload.year)
  formData.append('engineCc', payload.engineCc)
  formData.append('code', payload.code)
  formData.append('pricePerDay', payload.pricePerDay)
  formData.append('weekendPrice', payload.weekendPrice)
  formData.append('deposit', payload.deposit)
  formData.append('description', payload.description)
  formData.append('usageMode', payload.usageMode)
  formData.append('serviceArea', payload.serviceArea)
  formData.append('note', payload.note)
  formData.append('coverIndex', String(payload.coverIndex))
  formData.append('keepImageIds', JSON.stringify(payload.keepImageIds || []))
  formData.append(
    'coverExistingImageId',
    payload.coverExistingImageId ? String(payload.coverExistingImageId) : '',
  )

  payload.images.forEach((image) => {
    formData.append('images', image)
  })

  const response = await adminFetch(`/api/motorcycles/${id}`, {
    method: 'PUT',
    body: formData,
  })
  const result = (await response.json()) as ApiResponse<ApiMotorcycle>

  if (!response.ok) {
    throw new Error(result.message || 'Failed to update motorcycle catalog')
  }

  return mapApiMotorcycleToCatalog(result.data)
}
