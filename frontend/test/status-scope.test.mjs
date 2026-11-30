import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

test('three public statuses, status-driven card colors, legacy review and non-destructive area presentation', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
  const originalFetch = globalThis.fetch
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  try {
    const api = await server.ssrLoadModule('/src/services/motorcycleApi.ts')
    const { motorcycleStatuses, getMotorcycleStatusPresentation } = await server.ssrLoadModule('/src/data/motorcycleStatus.ts')
    const { filterCatalogs, availableFirst } = await server.ssrLoadModule('/src/lib/filterCatalogs.ts')
    const { displayServiceArea } = await server.ssrLoadModule('/src/lib/serviceArea.ts')
    const { CatalogCard } = await server.ssrLoadModule('/src/components/catalog/CatalogCard.tsx')
    const { NewCatalogForm } = await server.ssrLoadModule('/src/components/catalog/NewCatalogForm.tsx')
    const { LanguageProvider } = await server.ssrLoadModule('/src/i18n/LanguageProvider.tsx')
    assert.deepEqual([...motorcycleStatuses], ['AVAILABLE', 'RENTED', 'MAINTENANCE'])
    const storedArea = 'KHUSUS PAKAI JaBoDeTaBeK'
    const fixture = { name: 'Same model', brand: 'Test', model: 'Same', category: 'TEST', images: [], engineCc: 250, pricePerDay: 100000, weekendPrice: 150000, deposit: null, serviceArea: storedArea }
    let data = ['AVAILABLE', 'RENTED', 'MAINTENANCE', 'BOOKED', 'INACTIVE'].map((status, index) => ({ ...fixture, id: index + 1, code: `UNIT_${status}`, status }))
    data.push({ ...fixture, id: 6, code: null, status: 'RENTED' })
    data.reverse()
    let requested
    globalThis.fetch = async (url, options) => {
      requested = { url: String(url), options }
      return new Response(JSON.stringify({ status: 'ok', data }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    }
    const publicUnits = await api.getMotorcycleCatalogs()
    assert.equal(publicUnits.length, 3, 'legacy and uncoded units are hidden even if returned by an old API')
    assert.equal(publicUnits[0].status, 'AVAILABLE', 'available units precede non-available units returned earlier by the API')
    const mixed = [publicUnits[1], publicUnits[0], publicUnits[2]]
    const originalOrder = mixed.map(unit => unit.code)
    assert.equal(filterCatalogs(mixed, 'UNIT_', 'ALL', 'ALL')[0].status, 'AVAILABLE')
    assert.equal(availableFirst(mixed)[0].status, 'AVAILABLE')
    assert.deepEqual(mixed.map(unit => unit.code), originalOrder, 'sorting must not mutate source data')
    for (const status of motorcycleStatuses) {
      const results = filterCatalogs(publicUnits, `unit_${status.toLowerCase()}`, 'ALL', 'ALL')
      assert.equal(results.length, 1)
      assert.equal(results[0].status, status)
    }
    assert.equal(filterCatalogs(publicUnits, 'DOES_NOT_EXIST').length, 0)
    const managed = await api.getMotorcycleCatalogs(undefined, { managed: true })
    assert.equal(managed.length, 6)
    assert.match(requested.url, /\/api\/motorcycles\/manage$/)
    assert.equal(requested.options.credentials, 'include')
    assert.equal(requested.options.headers.get('X-Requested-With'), 'Snalfiann-Admin')
    const expected = { AVAILABLE: ['Tersedia', 'Available', '#15803d'], RENTED: ['Disewa', 'Rented', '#a16207'], MAINTENANCE: ['Dalam Perawatan', 'Under Maintenance', '#b91c1c'] }
    for (const language of ['id', 'en']) {
      Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => language } })
      const render = element => renderToStaticMarkup(createElement(LanguageProvider, null, element))
      for (const unit of publicUnits) {
        const [idLabel, enLabel, color] = expected[unit.status]
        const html = render(createElement(CatalogCard, { motorcycle: unit, onViewDetail() {} }))
        assert.ok(html.includes(language === 'id' ? idLabel : enLabel))
        assert.ok(html.includes(unit.code))
        assert.ok(html.includes(`border-left-color:${color}`))
        assert.ok(html.includes('border-l-4'))
        assert.equal(getMotorcycleStatusPresentation(unit.status).color, color)
      }
      const legacy = managed.find(unit => unit.status === 'BOOKED')
      const html = render(createElement(NewCatalogForm, { catalog: legacy, onCancel() {}, onSaved() {} }))
      assert.match(html, /<option value="" disabled="" selected=""/)
      assert.ok(!html.includes('value="BOOKED"'))
      assert.ok(!html.includes('value="INACTIVE"'))
      assert.ok(html.includes(language === 'id' ? 'kondisi unit dikonfirmasi' : 'confirming the unit condition'))
      assert.ok(html.includes('KHUSUS PAKAI Tangerang – Jakarta'))
      assert.equal(legacy.serviceArea, storedArea, 'presentation must not rewrite persisted form source')
    }
    data = data.map(unit => unit.id === 1 ? { ...unit, status: 'RENTED' } : unit)
    const refreshed = await api.getMotorcycleCatalogs()
    const updated = refreshed.find(unit => unit.apiId === 1)
    const newlyAvailable = data.find(unit => unit.status === 'MAINTENANCE')
    data = data.map(unit => unit.id === newlyAvailable.id ? { ...unit, status: 'AVAILABLE' } : unit)
    assert.equal((await api.getMotorcycleCatalogs())[0].apiId, newlyAvailable.id, 'refresh moves a newly available unit to the top')
    const updatedHtml = renderToStaticMarkup(createElement(LanguageProvider, null, createElement(CatalogCard, { motorcycle: updated })))
    assert.ok(updatedHtml.includes('border-left-color:#a16207'))
    assert.ok(updatedHtml.includes('Rented'))
    assert.equal(updated.serviceArea, storedArea)
    assert.equal(displayServiceArea('JABODETABEK, jabodetabek; Jakarta - Tangerang'), 'Tangerang – Jakarta, Tangerang – Jakarta; Tangerang – Jakarta')
    assert.equal(displayServiceArea('Bumi Indah, Kabupaten Tangerang'), 'Bumi Indah, Kabupaten Tangerang')
  } finally {
    globalThis.fetch = originalFetch
    if (originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage)
    else delete globalThis.localStorage
    await server.close()
  }
})
