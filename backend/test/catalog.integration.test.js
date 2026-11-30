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
    // Clone structure only into a disposable schema; never run migrations or use source sequences.
    const sourceSchema = new URL(process.env.DATABASE_URL).searchParams.get('schema') || 'public'
    const quote = value => '"' + value.replaceAll('"', '""') + '"'
    for (const enumName of ['MotorcycleStatus', 'BookingStatus']) {
      const values = (await admin.query('SELECT e.enumlabel FROM pg_enum e JOIN pg_type t ON t.oid=e.enumtypid JOIN pg_namespace n ON n.oid=t.typnamespace WHERE n.nspname=$1 AND t.typname=$2 ORDER BY e.enumsortorder', [sourceSchema, enumName])).rows
      assert.ok(values.length)
      await admin.query(`CREATE TYPE ${quote(enumName)} AS ENUM (${values.map(row => "'" + row.enumlabel.replaceAll("'", "''") + "'").join(',')})`)
    }
    const tables = ['Location', 'Motorcycle', 'MotorcycleImage', 'Customer', 'Booking', 'MotorcycleModel', 'AdminUser', 'AdminSession', 'AdminLoginThrottle']
    for (const table of tables) {
      await admin.query(`CREATE TABLE ${quote(table)} (LIKE ${quote(sourceSchema)}.${quote(table)} INCLUDING ALL)`)
      if (!['AdminSession', 'AdminLoginThrottle'].includes(table)) {
        const seq = quote(schema) + '.' + quote(table + '_id_seq')
        await admin.query(`CREATE SEQUENCE ${seq}`)
        await admin.query(`ALTER TABLE ${quote(table)} ALTER COLUMN id SET DEFAULT nextval('${seq}')`)
      }
    }
    for (const [table, enumName, defaultValue] of [['Motorcycle', 'MotorcycleStatus', 'AVAILABLE'], ['Booking', 'BookingStatus', 'PENDING']]) {
      await admin.query(`ALTER TABLE ${quote(table)} ALTER COLUMN status DROP DEFAULT`)
      await admin.query(`ALTER TABLE ${quote(table)} ALTER COLUMN status TYPE ${quote(enumName)} USING status::text::${quote(enumName)}`)
      await admin.query(`ALTER TABLE ${quote(table)} ALTER COLUMN status SET DEFAULT '${defaultValue}'::${quote(enumName)}`)
    }
    for (const [child, fk, parent, onDelete] of [['Motorcycle', 'locationId', 'Location', 'RESTRICT'], ['MotorcycleImage', 'motorcycleId', 'Motorcycle', 'CASCADE'], ['Booking', 'customerId', 'Customer', 'RESTRICT'], ['Booking', 'motorcycleId', 'Motorcycle', 'RESTRICT'], ['AdminSession', 'userId', 'AdminUser', 'CASCADE']]) {
      await admin.query(`ALTER TABLE ${quote(child)} ADD FOREIGN KEY (${quote(fk)}) REFERENCES ${quote(parent)}(id) ON DELETE ${onDelete} ON UPDATE CASCADE`)
    }
    // All app queries use this separate, disposable schema.
    require.cache[require.resolve('../src/lib/prisma')] = { exports: prisma }
    const app = require('../src/app')
    server = app.listen(0, '127.0.0.1')
    await new Promise(resolve => server.once('listening', resolve))
    const base = `http://127.0.0.1:${server.address().port}/api/motorcycles`
    const authBase = base.replace('/motorcycles', '/admin')
    const { hashPassword } = require('../src/lib/adminPasswords')
    const initialPassword = 'Initial test password 2026'
    const updatedPassword = 'Updated test password 2026'
    await prisma.adminUser.create({ data: { username: 'testadmin', passwordHash: await hashPassword(initialPassword), mustChangePassword: true } })
    const trusted = { 'X-Requested-With': 'Snalfiann-Admin', Origin: 'http://localhost:5173' }
    let cookie = ''
    async function authRequest(action, data, headers = {}) {
      return fetch(`${authBase}/${action}`, { method: 'POST', headers: { ...trusted, 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(data) })
    }
    assert.equal((await authRequest('login', { username: 'testadmin', password: 'wrong' })).status, 401)
    assert.equal((await authRequest('login', { username: 'testadmin', password: initialPassword }, { Origin: 'https://untrusted.example' })).status, 403)
    const signedIn = await authRequest('login', { username: 'testadmin', password: initialPassword })
    assert.equal(signedIn.status, 200)
    assert.match(signedIn.headers.get('set-cookie'), /HttpOnly/i)
    assert.match(signedIn.headers.get('set-cookie'), /SameSite=Strict/i)
    cookie = signedIn.headers.get('set-cookie').split(';')[0]
    assert.equal((await (await fetch(`${authBase}/me`, { headers: { Cookie: cookie } })).json()).data.mustChangePassword, true)
    assert.equal((await fetch(base, { method: 'POST', headers: { ...trusted, Cookie: cookie } })).status, 403, 'initial password must be changed before catalog writes')
    assert.equal((await authRequest('password', { currentPassword: initialPassword, newPassword: 'short' }, { Cookie: cookie })).status, 400)
    const changed = await authRequest('password', { currentPassword: initialPassword, newPassword: updatedPassword }, { Cookie: cookie })
    assert.equal(changed.status, 200)
    const oldCookie = cookie
    cookie = changed.headers.get('set-cookie').split(';')[0]
    assert.notEqual(cookie, oldCookie, 'password change rotates the session token')
    assert.equal((await fetch(`${authBase}/me`, { headers: { Cookie: oldCookie } })).status, 401)
    assert.equal((await (await fetch(`${authBase}/me`, { headers: { Cookie: cookie } })).json()).data.mustChangePassword, false)
    assert.equal((await fetch(base, { method: 'POST', headers: { Cookie: cookie } })).status, 403, 'cross-site form writes rejected without a trusted custom header')
    t.diagnostic('admin login, forced password change, cookie attributes, origin validation and session rotation passed')
    const { seedModels } = require('../prisma/seed-models')
    const models = require('../prisma/motorcycle-models.json')
    await seedModels(prisma)
    await seedModels(prisma)
    assert.equal(await prisma.motorcycleModel.count(), models.length, 'model seeding must be idempotent')
    assert.equal(await prisma.motorcycle.count(), 0, 'references must never create rental stock')
    const modelResponse = await fetch(`${base}/models`)
    assert.equal(modelResponse.status, 200)
    const modelBody = await modelResponse.json()
    assert.equal(modelBody.data.length, models.length)
    assert.equal(modelBody.data.find(model => model.model === 'ZX14R').engineCc, 1441)
    assert.ok(modelBody.data.find(model => model.model === 'ZX6R').aliases.includes('ZX636'))
    t.diagnostic('model references seeded twice, served over HTTP and kept separate from rental units')
    const valid = { name: 'Audit Test', category: 'TEST', brand: 'Test', model: 'Test', code: 'TEST1', engineCc: '250', pricePerDay: '100000', weekendPrice: '150000', deposit: '0' }
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=', 'base64')
    async function request(method, suffix = '', fields = valid, images = []) {
      const form = new FormData()
      for (const [key, value] of Object.entries(fields)) form.append(key, String(value))
      for (const file of images) form.append('images', new Blob([file.bytes || png], { type: file.type || 'image/png' }), file.name || 'test.png')
      const res = await fetch(base + suffix, { method, body: form, headers: { ...trusted, Cookie: cookie } })
      const body = await res.json()
      if (res.ok) for (const image of body.data.images) filesToClean.add(image.imageUrl)
      return { ...body, status: res.status }
    }
    const directoryFiles = async () => (await fs.readdir(uploadDirectory)).sort()
    const before = await directoryFiles()
    const unauthorized = new FormData()
    unauthorized.append('images', new Blob([png], { type: 'image/png' }), 'unauthorized.png')
    assert.equal((await fetch(base, { method: 'POST', body: unauthorized })).status, 401)
    assert.equal((await fetch(`${base}/1`, { method: 'PUT' })).status, 401)
    assert.deepEqual(await directoryFiles(), before, 'authorization runs before upload handling')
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

    for (const status of ['RENTED', 'MAINTENANCE', 'AVAILABLE']) {
      const changed = await request('PUT', `/${id}`, { ...valid, status })
      assert.equal(changed.status, 200)
      assert.equal(changed.data.status, status)
      const listed = await (await fetch(base)).json()
      assert.equal(listed.data.find(motorcycle => motorcycle.id === id).status, status)
    }
    assert.equal((await request('PUT', `/${id}`, { ...valid, status: 'WRONG' })).status, 400)
    for (const status of ['BOOKED', 'INACTIVE', 'ALL']) {
      assert.equal((await request('POST', '', { ...valid, code: `REJECT_${status}`, status }, [{}])).status, 400)
      assert.equal((await request('PUT', `/${id}`, { ...valid, status })).status, 400)
    }
    const sample = await prisma.motorcycle.findUnique({ where: { id } })
    const { id: ignoredId, ...legacyData } = sample
    const legacyImage = { imageUrl: sample.imageUrl, isCover: true, sortOrder: 0 }
    const legacy = await prisma.motorcycle.create({ data: { ...legacyData, code: 'LEGACY_BOOKED', status: 'BOOKED', images: { create: legacyImage } } })
    const inactive = await prisma.motorcycle.create({ data: { ...legacyData, code: 'LEGACY_INACTIVE', status: 'INACTIVE', images: { create: legacyImage } } })
    const publicBeforeReview = (await (await fetch(base)).json()).data
    assert.ok(!publicBeforeReview.some(unit => [legacy.id, inactive.id].includes(unit.id)))
    assert.equal((await fetch(`${base}/manage`)).status, 401)
    const managedResponse = await fetch(`${base}/manage`, { headers: { Cookie: cookie } })
    assert.equal(managedResponse.status, 200)
    const managed = (await managedResponse.json()).data
    assert.equal(managed.find(unit => unit.id === legacy.id).status, 'BOOKED')
    assert.equal(managed.find(unit => unit.id === inactive.id).status, 'INACTIVE')
    assert.equal((await request('PUT', `/${legacy.id}`, { ...valid, code: 'LEGACY_BOOKED' })).status, 400)
    assert.equal((await prisma.motorcycle.findUnique({ where: { id: legacy.id } })).status, 'BOOKED')
    assert.equal((await request('PUT', `/${legacy.id}`, { ...valid, code: 'LEGACY_BOOKED', status: 'MAINTENANCE' })).status, 200)
    assert.equal((await (await fetch(base)).json()).data.find(unit => unit.id === legacy.id).status, 'MAINTENANCE')
    for (const status of ['AVAILABLE', 'RENTED', 'MAINTENANCE']) {
      const saved = await request('POST', '', { ...valid, code: `SCOPE_${status}`, status }, [{}])
      assert.equal(saved.status, 201)
    }
    const scopeUnits = (await (await fetch(base)).json()).data.filter(unit => unit.code.startsWith('SCOPE_'))
    assert.deepEqual(new Set(scopeUnits.map(unit => unit.status)), new Set(['AVAILABLE', 'RENTED', 'MAINTENANCE']))
    t.diagnostic('three active coded statuses publicly visible; legacy records preserved, protected, rejected as new values and manually reviewed')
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
    assert.equal((await authRequest('logout', {}, { Cookie: cookie })).status, 200)
    assert.equal((await fetch(`${authBase}/me`, { headers: { Cookie: cookie } })).status, 401, 'logout revokes the session in PostgreSQL')
    const loginAgain = await authRequest('login', { username: 'testadmin', password: updatedPassword })
    const expiringCookie = loginAgain.headers.get('set-cookie').split(';')[0]
    await prisma.adminSession.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } })
    assert.equal((await fetch(`${authBase}/me`, { headers: { Cookie: expiringCookie } })).status, 401)
    for (let attempt = 0; attempt < 10; attempt++) assert.equal((await authRequest('login', { username: 'testadmin', password: 'bad' })).status, 401)
    assert.equal((await authRequest('login', { username: 'testadmin', password: updatedPassword })).status, 429, 'repeated password guessing is rate limited')
    t.diagnostic('logout, session expiry and login rate limiting passed')
  } finally {
    if (server) await new Promise(resolve => server.close(resolve))
    await prisma.$disconnect()
    await removeUploads([...filesToClean])
    // schema is generated above, validated, and contains only this test's data.
    await admin.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`)
    await admin.end()
  }
})
