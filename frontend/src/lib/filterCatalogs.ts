import type { CatalogMotorcycle } from '@/data/catalogData'

export function availableFirst(catalogs: CatalogMotorcycle[]) {
  return [...catalogs].sort((first, second) => Number(second.status === 'AVAILABLE') - Number(first.status === 'AVAILABLE'))
}

export function filterCatalogs(catalogs: CatalogMotorcycle[], search: string, category = 'ALL', status = 'ALL') {
  const keyword = search.trim().toLowerCase()
  return availableFirst(catalogs.filter(catalog => {
    const searchable = [catalog.name, catalog.brand, catalog.model, catalog.category, catalog.code,
      catalog.engineCc ? `${catalog.engineCc}cc` : ''].filter(Boolean).join(' ').toLowerCase()
    return (category === 'ALL' || catalog.category === category)
      && (status === 'ALL' || catalog.status === status)
      && (!keyword || searchable.includes(keyword))
  }))
}
