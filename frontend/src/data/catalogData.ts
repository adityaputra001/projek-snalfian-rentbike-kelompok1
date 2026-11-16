export type CatalogMotorcycleImage = {
  id: number
  imageUrl: string
  isCover: boolean
}

export type CatalogMotorcycle = {
  id: string
  apiId?: number
  status: MotorcycleStatus | null
  category: string
  name: string
  brand?: string
  model?: string
  year?: number | null
  engineCc?: number
  code: string
  pricePerDayValue?: number
  weekendPriceValue?: number
  depositValue?: number | null
  descriptionText?: string
  usageMode?: string | null
  serviceArea?: string | null
  note?: string | null
  weekdayPrice: string
  weekendPrice: string
  images: string[]
  imageItems?: CatalogMotorcycleImage[]
  description: string[]
}
import type { MotorcycleStatus } from './motorcycleStatus'

