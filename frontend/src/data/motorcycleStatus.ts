export const motorcycleStatuses = ['AVAILABLE', 'RENTED', 'MAINTENANCE'] as const
const storedMotorcycleStatuses = [...motorcycleStatuses, 'BOOKED', 'INACTIVE'] as const
export type MotorcycleStatus = typeof storedMotorcycleStatuses[number]

export function isActiveMotorcycleStatus(value: unknown): value is typeof motorcycleStatuses[number] {
  return motorcycleStatuses.some(status => status === value)
}

export const motorcycleStatusPresentation = {
  AVAILABLE: { labelKey: 'Availability AVAILABLE', color: '#15803d', badge: 'border-emerald-200 bg-emerald-50 text-emerald-800' },
  RENTED: { labelKey: 'Availability RENTED', color: '#a16207', badge: 'border-yellow-300 bg-yellow-50 text-yellow-900' },
  MAINTENANCE: { labelKey: 'Availability MAINTENANCE', color: '#b91c1c', badge: 'border-red-200 bg-red-50 text-red-800' },
  BOOKED: { labelKey: 'Availability BOOKED', color: '#737373', badge: 'border-neutral-300 bg-neutral-100 text-neutral-700' },
  INACTIVE: { labelKey: 'Availability INACTIVE', color: '#737373', badge: 'border-neutral-300 bg-neutral-100 text-neutral-700' },
  UNKNOWN: { labelKey: 'Availability UNKNOWN', color: '#737373', badge: 'border-neutral-300 bg-neutral-100 text-neutral-700' },
} as const

export function getMotorcycleStatusPresentation(status: MotorcycleStatus | null) {
  return motorcycleStatusPresentation[status || 'UNKNOWN']
}

export function parseMotorcycleStatus(value: unknown): MotorcycleStatus | null {
  return storedMotorcycleStatuses.find(status => status === value) ?? null
}
