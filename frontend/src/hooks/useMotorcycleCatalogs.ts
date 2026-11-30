import { useCallback, useEffect, useState } from 'react'
import type { CatalogMotorcycle } from '@/data/catalogData'
import { getMotorcycleCatalogs } from '@/services/motorcycleApi'

export function useMotorcycleCatalogs(managed = false) {
  const [catalogs, setCatalogs] = useState<CatalogMotorcycle[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [lastChecked, setLastChecked] = useState<Date | null>(null)
  const [revision, setRevision] = useState(0)
  const refresh = useCallback(() => {
    setIsLoading(true)
    setRevision(value => value + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    let pending = false
    async function load() {
      if (pending || controller.signal.aborted) return
      pending = true
      try {
        const result = await getMotorcycleCatalogs(controller.signal, { managed })
        if (!controller.signal.aborted) {
          setCatalogs(result)
          setLastChecked(new Date())
          setError('')
        }
      } catch (loadError) {
        if (!controller.signal.aborted) setError(loadError instanceof Error ? loadError.message : 'Failed to load motorcycle catalogs')
      } finally {
        pending = false
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }
    void load()
    const interval = window.setInterval(() => { if (document.visibilityState === 'visible') void load() }, 30000)
    const onFocus = () => { void load() }
    window.addEventListener('focus', onFocus)
    return () => {
      controller.abort()
      window.clearInterval(interval)
      window.removeEventListener('focus', onFocus)
    }
  }, [revision, managed])

  return { catalogs, isLoading, error, lastChecked, refresh }
}
