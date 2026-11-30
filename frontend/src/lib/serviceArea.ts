export const serviceAreaLabel = 'Tangerang – Jakarta'

// Presentation only: callers retain the original persisted strings when saving.
export function displayServiceArea(value: string) {
  return value.replace(/\bjabodetabek\b|\bjakarta\s*[-–—/]\s*tangerang\b|\btangerang\s*[-–—/]\s*jakarta\b/gi, serviceAreaLabel)
}
