const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const path = require('node:path')
const { randomUUID } = require('node:crypto')
require('dotenv').config()
const { Client } = require('pg')
const { PrismaPg } = require('@prisma/adapter-pg')
const { PrismaClient } = require('@prisma/client')
const { uploadDirectory, removeUploads } = require('../src/lib/uploadFiles')

test('catalog HTTP lifecycle, upload cleanup, uniqueness and transaction rollback in isolated schema', { timeout: 60000 }, async t => {
  const schema = `catalog_test_${randomUUID().replaceAll('-', '')}`
  assert.match(schema, /^catalog_test_[a-f0-9]{32}$/)
  const admin = new Client({ connectionString: process.env.DATABASE_URL })
  await admin.connect()
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }, { schema }) })
  const filesToClean = new Set()
  let server
  try {
    await admin.query(`CREATE SCHEMA "${schema}"`)
    await admin.query(`SET search_path TO "${schema}"`)
    const initial = await fs.readFile(path.join(__dirname, '../prisma/migrations/20260923000000_init_database/migration.sql'), 'utf8')
    await admin.query(initial.replace('CREATE SCHEMA IF NOT EXISTS "public";', ''))
    await admin.query(await fs.readFile(path.join(__dirname, '../prisma/migrations/20261115000000_unique_motorcycle_code/migration.sql'), 'utf8'))
    // All app queries use this separate, disposable schema.
    require.cache[require.resolve('../src/lib/prisma')] = { exports: prisma }
    const app = require('../src/app')
    server = app.listen(0, '127.0.0.1')
    await new Promise(resolve => server.once('listening', resolve))
    const base = `http://127.0.0.1:${server.address().port}/api/motorcycles`
    const valid = { name: 'Audit Test', category: 'TEST', brand: 'Test', model: 'Test', code: 'TEST1', engineCc: '250', pricePerDay: '100000', weekendPrice: '150000', deposit: '0' }
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=', 'base64')
    async function request(method, suffix = '', fields = valid, images = []) {
      const form = new FormData()
      for (const [key, value] of Object.entries(fields)) form.append(key, String(value))
      for (const file of images) form.append('images', new Blob([file.bytes || png], { type: file.type || 'image/png' }), file.name || 'test.png')
      const res = await fetch(base + suffix, { method, body: form })
      const body = await res.json()
      if (res.ok) for (const image of body.data.images) filesToClean.add(image.imageUrl)
      return { ...body, status: res.status }
    }
    const directoryFiles = async () => (await fs.readdir(uploadDirectory)).sort()
    const before = await directoryFiles()
    for (const change of [{ name: ' ' }, { engineCc: 'abc' }, { pricePerDay: '-100' }, { year: '2026.5' }]) {
      assert.equal((await request('POST', '', { ...valid, ...change }, [{}])).status, 400)
      assert.deepEqual(await directoryFiles(), before, 'rejected fields must remove uploaded file')
    }
    assert.equal((await request('POST', '', valid, [{ type: 'text/plain', name: 'bad.txt' }])).status, 400)
    assert.equal((await request('POST', '', valid, [{ bytes: Buffer.alloc(5 * 1024 * 1024 + 1) }])).status, 413)
    assert.equal((await request('POST', '', valid, Array.from({ length: 9 }, () => ({})))).status, 400)
    assert.deepEqual(await directoryFiles(), before, 'Multer failures must leave no files')
    t.diagnostic('invalid fields, non-images, file size and image count rejected with cleanup')

    const created = await request('POST', '', { ...valid, coverIndex: '1' }, [{}, {}])
    assert.equal(created.status, 201)
    assert.equal(created.data.images.length, 2)
    assert.equal(created.data.images[0].isCover, true)
    assert.equal(created.data.deposit, 0)
    const id = created.data.id
    const originalCover = created.data.images[0]
    const otherImage = created.data.images[1]
    const noPhotoChange = await request('PUT', `/${id}`, { ...valid, name: 'Updated' })
    assert.equal(noPhotoChange.status, 200)
    assert.equal(noPhotoChange.data.images[0].id, originalCover.id, 'plain update preserves cover')

    const added = await request('PUT', `/${id}`, { ...valid, keepImageIds: JSON.stringify([originalCover.id, otherImage.id]), coverExistingImageId: String(originalCover.id), coverIndex: '0' }, [{}])
    assert.equal(added.status, 200)
    assert.equal(added.data.images[0].id, originalCover.id, 'explicit old cover retained while adding image')
    const newImage = added.data.images.find(image => ![originalCover.id, otherImage.id].includes(image.id))
    const updated = await request('PUT', `/${id}`, { ...valid, keepImageIds: JSON.stringify([newImage.id, otherImage.id]), coverExistingImageId: String(newImage.id) })
    assert.equal(updated.status, 200)
    assert.equal(updated.data.images[0].id, newImage.id)
    assert.equal(updated.data.images.filter(image => image.isCover).length, 1)
    await assert.rejects(fs.stat(path.join(uploadDirectory, path.basename(originalCover.imageUrl))), { code: 'ENOENT' })
    t.diagnostic('create, edit, retain/add/remove photos and select cover passed')

    const snapshot = await prisma.motorcycle.findUnique({ where: { id }, include: { images: { orderBy: { id: 'asc' } } } })
    assert.equal((await request('PUT', `/${id}`, { ...valid, keepImageIds: '[]' })).status, 400)
    assert.equal((await request('PUT', `/${id}`, { ...valid, keepImageIds: '[99999]' })).status, 400)
    for (const invalidId of ['abc', '0', '-1', '1.5']) assert.equal((await request('PUT', `/${invalidId}`)).status, 400)
    assert.equal((await request('PUT', '/2147483647')).status, 404)

    // Fail after photo deletes/inserts to prove the whole edit rolls back.
    const beforeRollback = await directoryFiles()
    const originalTransaction = prisma.$transaction.bind(prisma)
    prisma.$transaction = (callback, options) => originalTransaction(tx => callback(new Proxy(tx, {
      get(target, key) {
        if (key === 'motorcycle') return new Proxy(target.motorcycle, { get(model, operation) {
          if (operation === 'update') return () => { throw new Error('Injected transaction failure') }
          return model[operation]
        } })
        return target[key]
      },
    })), options)
    try {
      const failed = await request('PUT', `/${id}`, { ...valid, name: 'Must roll back', keepImageIds: JSON.stringify([newImage.id]), coverIndex: '0' }, [{}])
      assert.equal(failed.status, 500)
    } finally {
      prisma.$transaction = originalTransaction
    }
    assert.deepEqual(await prisma.motorcycle.findUnique({ where: { id }, include: { images: { orderBy: { id: 'asc' } } } }), snapshot)
    assert.deepEqual(await directoryFiles(), beforeRollback, 'failed transaction must preserve old files and remove new upload')
    t.diagnostic('injected mid-update failure rolled back all data/photo changes')

    for (const status of ['BOOKED', 'RENTED', 'MAINTENANCE', 'INACTIVE', 'AVAILABLE']) {
      const changed = await request('PUT', `/${id}`, { ...valid, status })
      assert.equal(changed.status, 200)
      assert.equal(changed.data.status, status)
      const listed = await (await fetch(base)).json()
      assert.equal(listed.data.find(motorcycle => motorcycle.id === id).status, status)
    }
    assert.equal((await request('PUT', `/${id}`, { ...valid, status: 'WRONG' })).status, 400)
    assert.equal((await request('PUT', `/${id}`, { ...valid, status: 'RENTED' })).data.status, 'RENTED')
    assert.equal((await request('PUT', `/${id}`, valid)).data.status, 'RENTED', 'editing catalog without status must preserve availability')
    t.diagnostic('unit statuses persist through edits and GET; invalid status rejected')

    const beforeDuplicates = await directoryFiles()
    const duplicate = await request('POST', '', valid, [{}])
    assert.equal(duplicate.status, 409)
    assert.deepEqual(await directoryFiles(), beforeDuplicates)
    const concurrent = await Promise.all([request('POST', '', { ...valid, code: 'RACE' }, [{}]), request('POST', '', { ...valid, code: 'RACE' }, [{}])])
    assert.deepEqual(concurrent.map(result => result.status).sort(), [201, 409])
    assert.equal(await prisma.motorcycle.count({ where: { code: 'RACE' } }), 1)
    t.diagnostic('duplicate and concurrent unit codes rejected by database')
  } finally {
    if (server) await new Promise(resolve => server.close(resolve))
    await prisma.$disconnect()
    await removeUploads([...filesToClean])
    // schema is generated above, validated, and contains only this test's data.
    await admin.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`)
    await admin.end()
  }
})
