// One-time repair for the verified local legacy database. Business tables are
// never reset. Original migration records remain in a separate archive table.
require('dotenv').config()
const { Client } = require('pg')
const { readFileSync, writeFileSync, unlinkSync } = require('node:fs')
const path = require('node:path')
const { createHash, randomUUID } = require('node:crypto')
const { spawnSync } = require('node:child_process')

async function main() {
  const url = new URL(process.env.DATABASE_URL)
  if (!['localhost', '127.0.0.1'].includes(url.hostname) || url.pathname !== '/snalfian_rent_bike' || ![null, 'public'].includes(url.searchParams.get('schema'))) {
    throw new Error('This repair is restricted to the local snalfian_rent_bike public schema')
  }
  const baseline = '20260923000000_init_database'
  const expected = ['20260912000000_init_database', '20260913122602_add_motorcycle_catalog_images', '20260913130644_add_motorcycle_category', '20260913134035_allow_same_motorcycle_name']
  const client = new Client({ connectionString: process.env.DATABASE_URL })
  await client.connect()
  try {
    const rows = (await client.query('SELECT * FROM public._prisma_migrations ORDER BY migration_name')).rows
    if (rows.some(row => row.migration_name === baseline && row.finished_at && !row.rolled_back_at)) {
      const legacyArchive = await client.query("SELECT to_regclass('public._prisma_migrations_archive_20261115') AS name")
      if (legacyArchive.rows[0].name) {
        await client.query('BEGIN')
        try {
          await client.query('CREATE SCHEMA IF NOT EXISTS migration_history_archive')
          await client.query('ALTER TABLE public._prisma_migrations_archive_20261115 SET SCHEMA migration_history_archive')
          await client.query('COMMIT')
        } catch (error) {
          await client.query('ROLLBACK')
          throw error
        }
      }
      console.log('Baseline already recorded; no history changes needed.')
      return
    }
    if (JSON.stringify(rows.map(row => row.migration_name)) !== JSON.stringify(expected) || rows.some(row => !row.finished_at || row.rolled_back_at)) {
      throw new Error('Unexpected migration history; refusing automatic reconciliation')
    }
    const schemaPath = path.join(__dirname, '../prisma/.baseline-check.prisma')
    const schema = readFileSync(path.join(__dirname, '../prisma/schema.prisma'), 'utf8').replace(/(code\s+String\?)\s+@unique/, '$1')
    writeFileSync(schemaPath, schema)
    try {
      const check = spawnSync(process.execPath, [require.resolve('prisma/build/index.js'), 'migrate', 'diff', '--from-config-datasource', '--to-schema', schemaPath, '--exit-code'], { cwd: path.join(__dirname, '..'), encoding: 'utf8' })
      if (check.status !== 0) throw new Error(`Database does not match the baseline: ${check.stdout}\n${check.stderr}`)
    } finally {
      unlinkSync(schemaPath)
    }
    const sql = readFileSync(path.join(__dirname, `../prisma/migrations/${baseline}/migration.sql`))
    const checksum = createHash('sha256').update(sql).digest('hex')
    await client.query('BEGIN')
    try {
      await client.query('LOCK TABLE public._prisma_migrations IN ACCESS EXCLUSIVE MODE')
      const lockedRows = (await client.query('SELECT * FROM public._prisma_migrations ORDER BY migration_name')).rows
      if (JSON.stringify(lockedRows) !== JSON.stringify(rows)) throw new Error('Migration history changed during verification')
      await client.query('CREATE SCHEMA IF NOT EXISTS migration_history_archive')
      await client.query('CREATE TABLE migration_history_archive._prisma_migrations_archive_20261115 AS TABLE public._prisma_migrations')
      await client.query('DELETE FROM public._prisma_migrations')
      await client.query('INSERT INTO public._prisma_migrations (id, checksum, finished_at, migration_name, applied_steps_count) VALUES ($1, $2, now(), $3, 1)', [randomUUID(), checksum, baseline])
      await client.query('COMMIT')
      console.log('Reconciled baseline. Original records preserved in migration_history_archive._prisma_migrations_archive_20261115. Business data unchanged.')
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    }
  } finally {
    await client.end()
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1 })
