const { test } = require('node:test')
const assert = require('node:assert/strict')
const { validateCatalog, imageSelection, positiveId } = require('../src/lib/catalogValidation')

const valid = { name: ' Test ', category: 'test', brand: 'Test', model: 'Test', code: 'T1', engineCc: '250', pricePerDay: '100000', weekendPrice: '150000' }

test('catalog validation rejects invalid numbers and blank fields, preserving zero deposit', () => {
  for (const change of [{ name: ' ' }, { engineCc: 'abc' }, { engineCc: '1.5' }, { pricePerDay: '-1' }, { pricePerDay: '0' }, { weekendPrice: 'Infinity' }, { year: '2026.5' }, { deposit: '-1' }, { pricePerDay: '10000000000' }, { pricePerDay: '1.001' }, { code: [] }]) {
    assert.throws(() => validateCatalog({ ...valid, ...change }), { statusCode: 400 })
  }
  const result = validateCatalog({ ...valid, deposit: '0' })
  assert.equal(result.name, 'Test')
  assert.equal(result.category, 'TEST')
  assert.equal(result.deposit, 0)
  assert.equal(result.year, null)
  assert.equal(validateCatalog({ ...valid, status: 'RENTED' }).status, 'RENTED')
  for (const status of ['WRONG', '', null, ['AVAILABLE']]) assert.throws(() => validateCatalog({ ...valid, status }), { statusCode: 400 })
})

test('ID and photo selection reject malformed IDs, foreign photos and invalid covers', () => {
  for (const id of ['abc', '0', '-1', '1.5', '1e2', '2147483648']) assert.throws(() => positiveId(id), { statusCode: 400 })
  const images = [{ id: 1 }, { id: 2 }]
  for (const body of [{ keepImageIds: 'oops' }, { keepImageIds: '[3]' }, { keepImageIds: '[1,1]' }, { keepImageIds: '[1]', coverExistingImageId: 2 }, { keepImageIds: '[]' }, { coverIndex: -1 }]) {
    assert.throws(() => imageSelection(body, [], images), { statusCode: 400 })
  }
  assert.throws(() => imageSelection({}, Array(9).fill({})), { statusCode: 400 })
  assert.deepEqual(imageSelection({}, [], images).keepIds, [1, 2])
})
