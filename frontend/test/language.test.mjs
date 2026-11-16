import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

test('language dictionaries, saved preference and rendered pages match both languages', async t => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  const originalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  try {
    const { translate, messages } = await server.ssrLoadModule('/src/i18n/messages.ts')
    const { LanguageProvider } = await server.ssrLoadModule('/src/i18n/LanguageProvider.tsx')
    const { AppRoutes } = await server.ssrLoadModule('/src/routes/AppRoutes.tsx')
    const { mapApiMotorcycleToCatalog } = await server.ssrLoadModule('/src/services/motorcycleApi.ts')
    const { CatalogCard } = await server.ssrLoadModule('/src/components/catalog/CatalogCard.tsx')
    const { filterCatalogs } = await server.ssrLoadModule('/src/lib/filterCatalogs.ts')
    const fixture = { id: 1, name: 'Test Motorcycle', brand: 'Test', model: 'Test', code: 'TEST', category: 'TEST', images: [], pricePerDay: 100000, weekendPrice: 150000, deposit: null }
    const sampleCatalogs = [
      mapApiMotorcycleToCatalog({ ...fixture, id: 1, category: 'XMAX', code: 'VBQ', engineCc: 250, status: 'AVAILABLE' }),
      mapApiMotorcycleToCatalog({ ...fixture, id: 2, category: 'XMAX', code: 'VBV', engineCc: 250, status: 'RENTED' }),
      mapApiMotorcycleToCatalog({ ...fixture, id: 3, category: 'ZX25R', code: 'ZX1', engineCc: 250, status: 'BOOKED' }),
    ]
    assert.deepEqual(filterCatalogs(sampleCatalogs, '', 'XMAX', 'RENTED').map(catalog => catalog.code), ['VBV'])
    assert.deepEqual(filterCatalogs(sampleCatalogs, ' vbq ', 'XMAX', 'AVAILABLE').map(catalog => catalog.code), ['VBQ'])
    assert.equal(filterCatalogs(sampleCatalogs, 'VBQ', 'XMAX', 'RENTED').length, 0)
    assert.equal(filterCatalogs(sampleCatalogs, '250cc').length, 3)
    assert.equal(filterCatalogs(sampleCatalogs, '').length, 3)
    for (const [key, value] of Object.entries(messages)) {
      assert.ok(value.id.trim(), `${key} needs Indonesian text`)
      assert.ok(value.en.trim(), `${key} needs English text`)
    }
    assert.equal(translate('Motorcycle code already exists', 'id'), 'Kode unit sudah digunakan.')
    assert.equal(translate('engineCc is required', 'en'), 'Engine Capacity (CC) is required.')
    assert.equal(translate('year: masukkan angka yang valid dan bulat.', 'en'), 'Year: enter a valid whole number.')
    assert.equal(translate('Invalid coverIndex', 'id'), 'Pilihan foto tidak valid. Periksa foto dan foto utama.')
    assert.equal(translate('Select photo', 'en', {number: 2, name: 'XMAX'}), 'Select photo 2: XMAX')
    assert.equal(translate('XMAX TECHMAX 250 ABS 2026', 'en'), 'XMAX TECHMAX 250 ABS 2026')

    function render(route, savedLanguage) {
      Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: key => key === 'snalfian-language' ? savedLanguage : null } })
      return renderToStaticMarkup(createElement(LanguageProvider, null,
        createElement(MemoryRouter, { initialEntries: [route] }, createElement(AppRoutes))))
    }
    for (const language of ['id', 'en']) {
      const english = language === 'en'
      for (const [status, label] of [['AVAILABLE', english ? 'Available' : 'Tersedia'], ['BOOKED', english ? 'Booked' : 'Sudah Dipesan'], ['RENTED', english ? 'Currently Rented' : 'Sedang Disewa'], ['MAINTENANCE', english ? 'Under Maintenance' : 'Dalam Perawatan'], ['INACTIVE', english ? 'Inactive' : 'Nonaktif'], ['UNRECOGNIZED', english ? 'Status Unknown' : 'Status Belum Diketahui']]) {
        Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => language } })
        const motorcycle = mapApiMotorcycleToCatalog({ ...fixture, status })
        const card = renderToStaticMarkup(createElement(LanguageProvider, null, createElement(CatalogCard, { motorcycle })))
        assert.ok(card.includes(label), `catalog badge must reflect ${status} in ${language}`)
        if (status === 'UNRECOGNIZED') assert.equal(motorcycle.status, null)
      }
      const cases = [
        ['/', english ? 'Find your motorcycle for every journey.' : 'Temukan motor pilihan untuk setiap perjalanan.'],
        ['/motor', english ? 'Available Units' : 'Unit Tersedia'],
        ['/motor/new', english ? 'New Motorcycle Catalog' : 'Katalog Motor Baru'],
        ['/motor/4', english ? 'Motorcycle Details' : 'Detail Kendaraan'],
        ['/location', english ? 'Copy Coordinates' : 'Salin Koordinat'],
        ['/information', english ? 'Rental Information' : 'Informasi Penyewaan'],
      ]
      for (const [route, expected] of cases) {
        const html = render(route, language)
        assert.ok(html.includes(expected), `${route} must render ${language}: ${expected}`)
        assert.ok(html.includes(english ? '>Home<' : '>Beranda<'), `${route} navigation must match ${language}`)
        assert.match(html, new RegExp(`<option value="${language}"[^>]*selected`), 'selector must show saved preference')
      }
      const form = render('/motor/new', language)
      assert.ok(form.includes(english ? 'Motorcycle Name' : 'Nama Motor'))
      assert.ok(form.includes(english ? 'Save Catalog' : 'Simpan Katalog'))
      assert.ok(!form.includes(english ? 'Simpan Katalog' : 'Save Catalog'))
      assert.ok(form.includes(english ? 'Currently Rented' : 'Sedang Disewa'))
      const availability = render('/motor', language)
      assert.ok(availability.includes(english ? 'Booked' : 'Sudah Dipesan'))
      assert.ok(!availability.includes('href="/booking"'))
      assert.ok(!availability.includes('href="/availability"'))
      assert.ok(availability.includes(english ? 'All Statuses' : 'Semua Status'))
      const information = render('/information', language)
      for (const document of ['KTP', 'KK', 'SIM C', 'NPWP']) assert.ok(information.includes(`>${document}<`))
      assert.ok(information.includes('08.00 – 22.00 WIB'))
      assert.ok(information.includes('085212003338'))
      assert.ok(information.includes('href="https://wa.me/6285212003338"'))
      assert.ok(information.includes('JABODETABEK'))
      assert.ok(information.includes(english ? 'IDR 50,000 per hour' : 'Rp50.000 per jam'))
      assert.ok(information.includes(english ? 'one day before your scheduled rental' : 'H-1 sebelum jadwal penyewaan'))
      assert.ok(information.includes(english ? 'deposit depends on the motorcycle type' : 'deposit tergantung jenis motor'))
      assert.ok(information.includes(english ? 'About Us' : 'Tentang Kami'))
      assert.ok(information.includes(english ? 'Photoshoots &amp; video production' : 'Pemotretan &amp; produksi video'))
      assert.ok(information.includes(english ? 'Airport delivery' : 'Pengantaran ke bandara'))
      assert.ok(information.includes(english ? 'Weekly rental' : 'Sewa mingguan'))
      assert.ok(!information.includes(english ? 'Simpan Katalog' : 'Contact via WhatsApp'))
      t.diagnostic(`all 6 routes and catalog form render in ${language}`)
    }
    assert.ok(render('/motor/new', 'invalid').includes('Simpan Katalog'), 'invalid preference falls back to Indonesian')
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('Storage blocked') } })
    const fallback = renderToStaticMarkup(createElement(LanguageProvider, null, createElement(MemoryRouter, { initialEntries: ['/motor/new'] }, createElement(AppRoutes))))
    assert.ok(fallback.includes('Simpan Katalog'), 'blocked storage must not break rendering')
  } finally {
    if (originalStorage) Object.defineProperty(globalThis, 'localStorage', originalStorage)
    else delete globalThis.localStorage
    await server.close()
  }
})
