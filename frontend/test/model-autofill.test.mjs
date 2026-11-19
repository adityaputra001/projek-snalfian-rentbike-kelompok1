import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { readFile } from 'node:fs/promises'

const seed = JSON.parse(await readFile(new URL('../../backend/prisma/motorcycle-models.json', import.meta.url), 'utf8'))
const manufacturerModels = seed.map(model => ({ ...model, id: model.slug, source: 'manufacturer' }))

test('model autofill resolves verified models and local categories without confusing variants', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
  try {
    const { buildModelReferences, findModelReference, applyModelReference, getModelVariantLabel } = await server.ssrLoadModule('/src/data/motorcycleModels.ts')
    const references = buildModelReferences([], manufacturerModels)
    for (const [input, brand, cc] of [
      ['zx25rr', 'Kawasaki', 250], ['Kawasaki Ninja ZX-25RR', 'Kawasaki', 250], ['ZX25R', 'Kawasaki', 250],
      ['ZX-6R', 'Kawasaki', 636], ['Z900', 'Kawasaki', 948], ['XMAX Tech Max', 'Yamaha', 250],
      ['NMAX Turbo', 'Yamaha', 155], ['Aerox 155', 'Yamaha', 155], ['PCX 160', 'Honda', 160],
      ['Vario 125', 'Honda', 125], ['Vario 150', 'Honda', 150], ['Vario 160', 'Honda', 160],
      ['Suzuki GSX-R150', 'Suzuki', 150],
      ['ZX14', 'Kawasaki', 1441], ['ZX636', 'Kawasaki', 636], ['Z1000', 'Kawasaki', 1043],
      ['R1', 'Yamaha', 998], ['R6', 'Yamaha', 599], ['Panigale V4 R', 'Ducati', 998],
      ['Panigale V4', 'Ducati', 1103], ['Streetfighter V4', 'Ducati', 1103],
    ]) {
      const model = findModelReference(references, input)
      assert.ok(model, `${input} must resolve`)
      assert.equal(model.brand, brand)
      assert.equal(model.engineCc, cc)
    }
    for (const input of ['ZX25', 'Vario', 'PCX', 'R15', 'V4', 'Ducati V4', 'V2', 'unlisted motorcycle', '']) {
      assert.equal(findModelReference(references, input), null, `${input} must not guess a variant`)
    }
    const local = { id: 'db-123', apiId: 123, brand: 'Yamaha', model: 'XMAX', category: 'MAXI', engineCc: 250 }
    const withLocal = buildModelReferences([local, { ...local, id: 'db-124', apiId: 124 }], manufacturerModels)
    assert.equal(findModelReference(withLocal, 'XMAX250').category, 'MAXI')
    assert.equal(withLocal.filter(reference => reference.model === 'XMAX').length, 1)
    const repeated = buildModelReferences([
      { ...local, brand: 'KAWASAKI', model: 'KAWASAKIZX25RR', category: 'ZX25RR' },
      { ...local, id: 'other', brand: 'Kawasaki', model: 'ZX25RR', category: 'ZX25R' },
    ], manufacturerModels)
    assert.equal(repeated.filter(reference => reference.brand.toUpperCase() === 'KAWASAKI' && reference.model.includes('25RR')).length, 1, 'category differences and repeated brand must not duplicate a model')
    assert.ok(findModelReference(repeated, 'ZX25RR'), 'duplicates must not make exact autofill ambiguous')
    assert.equal(getModelVariantLabel({ variantNote: '636 cc' }), '')
    assert.equal(getModelVariantLabel({ variantNote: '2025+ · 890 cc' }), '2025+')
    const custom = { id: 'db-200', apiId: 200, brand: 'Vespa', model: 'Sprint150', category: 'VESPA', engineCc: 150 }
    assert.equal(findModelReference(buildModelReferences([custom]), 'Vespa Sprint 150').engineCc, 150)
    const conflicts = buildModelReferences([custom, { ...custom, id: 'db-201', engineCc: 125 }])
    assert.equal(findModelReference(conflicts, 'Sprint150'), null, 'conflicting local specs require an explicit selection')

    const blank = { name: '', model: '', brand: '', category: '', engineCc: '', code: 'NEW-CODE', year: '2026', pricePerDay: '500000' }
    const zx = findModelReference(references, 'ZX25RR')
    const first = applyModelReference(blank, 'ZX25RR', zx, {})
    assert.equal(first.form.name, 'Kawasaki ZX25RR')
    assert.equal(first.form.category, 'ZX25R')
    assert.equal(first.form.engineCc, '250')
    assert.equal(first.form.code, blank.code)
    assert.equal(first.form.year, blank.year)
    assert.equal(first.form.pricePerDay, blank.pricePerDay)
    const pcx = findModelReference(references, 'PCX160')
    const switched = applyModelReference(first.form, 'PCX160', pcx, first.auto)
    assert.equal(switched.form.name, 'Honda PCX160')
    assert.equal(switched.form.brand, 'Honda')
    const customTitle = applyModelReference({ ...first.form, name: 'My custom title' }, 'PCX160', pcx, first.auto)
    assert.equal(customTitle.form.name, 'My custom title')
    const unknown = applyModelReference({ ...first.form, engineCc: '300' }, 'Custom model', null, first.auto)
    assert.equal(unknown.form.brand, '')
    assert.equal(unknown.form.category, '')
    assert.equal(unknown.form.name, '')
    assert.equal(unknown.form.engineCc, '300', 'manual correction survives clearing an automatic model match')
  } finally {
    await server.close()
  }
})

test('reference data has stable unique keys, valid specs and manufacturer source URLs', () => {
  assert.equal(new Set(seed.map(model => model.slug)).size, seed.length)
  for (const model of seed) {
    assert.ok(model.brand && model.model && model.category && model.aliases.every(alias => typeof alias === 'string'))
    assert.ok(Number.isInteger(model.engineCc) && model.engineCc > 0 && model.engineCc < 3000)
    assert.equal(new URL(model.sourceUrl).protocol, 'https:')
    assert.ok(Number.isFinite(Date.parse(model.checkedAt)))
  }
})
