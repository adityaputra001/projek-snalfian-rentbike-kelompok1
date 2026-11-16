export const motorcycleStatuses = ['AVAILABLE', 'BOOKED', 'RENTED', 'MAINTENANCE', 'INACTIVE'] as const
export type MotorcycleStatus = typeof motorcycleStatuses[number]

export function parseMotorcycleStatus(value: unknown): MotorcycleStatus | null {
  return motorcycleStatuses.find(status => status === value) ?? null
}
