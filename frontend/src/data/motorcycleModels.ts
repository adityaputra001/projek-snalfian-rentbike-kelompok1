import type { CatalogMotorcycle } from './catalogData'

export type MotorcycleModelReference = {
  id: string
  brand: string
  model: string
  category: string
  engineCc: number
  aliases: string[]
  source: 'manufacturer' | 'catalog'
  sourceUrl: string
  variantNote?: string
}

export function normalizeModel(value: string) {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '')
}

export function getModelVariantLabel(reference: MotorcycleModelReference) {
  return (reference.variantNote || '').split('·')
    .map(part => part.trim())
    .filter(part => part && !/^\d+(?:[.,]\d+)?\s*cc$/i.test(part))
    .join(' · ')
}

function withoutBrand(model: string, brand: string) {
  const words = model.trim().split(/\s+/)
  const brandWords = brand.trim().split(/\s+/)
  if (brandWords.every((word, index) => words[index]?.toUpperCase() === word.toUpperCase())) {
    return words.slice(brandWords.length).join(' ') || model.trim()
  }
  return model.trim()
}

function matchesReference(reference: MotorcycleModelReference, value: string) {
  const query = normalizeModel(value)
  return [reference.model, ...reference.aliases].some(alias =>
    normalizeModel(alias) === query || normalizeModel(`${reference.brand} ${alias}`) === query,
  )
}

export function buildModelReferences(catalogs: CatalogMotorcycle[], models: MotorcycleModelReference[] = []): MotorcycleModelReference[] {
  const references = models.map(model => ({ ...model }))
  for (const reference of references) {
    const familyCategories = catalogs.filter(catalog => normalizeModel(catalog.brand || '') === normalizeModel(reference.brand)
      && (matchesReference(reference, catalog.model || '') || normalizeModel(catalog.category) === normalizeModel(reference.category)))
      .map(catalog => catalog.category.trim().toUpperCase()).filter(Boolean)
    const categories = [...new Set(familyCategories)]
    if (categories.length === 1) reference.category = categories[0]
  }
  const result: MotorcycleModelReference[] = [...references]
  for (const catalog of catalogs) {
    if (!catalog.brand?.trim() || !catalog.model?.trim() || !catalog.engineCc || !catalog.category.trim()) continue
    const existing = result.find(reference => normalizeModel(reference.brand) === normalizeModel(catalog.brand!)
      && matchesReference(reference, catalog.model!) && reference.engineCc === catalog.engineCc)
    if (existing) continue
    result.push({ id: `catalog-${catalog.id}`, brand: catalog.brand.trim(), model: withoutBrand(catalog.model, catalog.brand), category: catalog.category.trim().toUpperCase(),
      engineCc: catalog.engineCc, aliases: [], source: 'catalog', sourceUrl: catalog.apiId ? `/motor/${catalog.apiId}` : '' })
  }
  return result
}

export function findModelReference(references: MotorcycleModelReference[], model: string) {
  const matches = references.filter(reference => matchesReference(reference, model))
  return matches.length === 1 ? matches[0] : null
}

export type AutofillFields = { name: string; model: string; brand: string; category: string; engineCc: string }
export type AutoValues = Partial<Omit<AutofillFields, 'model'>>

export function applyModelReference<T extends AutofillFields>(form: T, model: string, reference: MotorcycleModelReference | null, previous: AutoValues) {
  const next = { ...form, model }
  const auto: AutoValues = {}
  if (reference) {
    next.brand = reference.brand
    next.category = reference.category
    next.engineCc = String(reference.engineCc)
    Object.assign(auto, { brand: next.brand, category: next.category, engineCc: next.engineCc })
    if (!form.name.trim() || form.name === previous.name) {
      next.name = `${reference.brand} ${reference.model}`
      auto.name = next.name
    }
  } else {
    for (const field of ['brand', 'category', 'engineCc', 'name'] as const) {
      if (previous[field] !== undefined && form[field] === previous[field]) next[field] = ''
    }
  }
  return { form: next, auto }
}
