const path = require('node:path')
const fs = require('node:fs')
const backend = path.resolve(__dirname, '../../../backend')
require(path.join(backend, 'node_modules/dotenv')).config({ path: path.join(backend, '.env'), quiet: true })
const { Client } = require(path.join(backend, 'node_modules/pg'))
async function main() {
  const schema = new URL(process.env.DATABASE_URL).searchParams.get('schema') || 'public'
  const q = value => '"' + value.replaceAll('"', '""') + '"'
  const client = new Client({ connectionString: process.env.DATABASE_URL, options: '-c default_transaction_read_only=on' })
  await client.connect()
  try {
    await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY')
    const fingerprints = {}
    for (const table of ['Motorcycle', 'MotorcycleImage', 'Location']) {
      fingerprints[table] = (await client.query(`SELECT count(*)::int AS rows, md5(coalesce(jsonb_agg(to_jsonb(t) ORDER BY id)::text, '[]')) AS digest FROM ${q(schema)}.${q(table)} t`)).rows[0]
    }
    fingerprints.migrations = (await client.query(`SELECT count(*)::int AS rows, md5(coalesce(jsonb_agg(to_jsonb(t) ORDER BY migration_name)::text, '[]')) AS digest FROM ${q(schema)}._prisma_migrations t`)).rows[0]
    const statuses = (await client.query(`SELECT status::text, count(*)::int AS units FROM ${q(schema)}."Motorcycle" GROUP BY status ORDER BY status`)).rows
    const areaSources = (await client.query(`SELECT count(*) FILTER (WHERE "serviceArea" ~* 'jabodetabek')::int AS "serviceArea", count(*) FILTER (WHERE description ~* 'jabodetabek')::int AS description, count(*) FILTER (WHERE "usageMode" ~* 'jabodetabek')::int AS "usageMode", count(*) FILTER (WHERE note ~* 'jabodetabek')::int AS note FROM ${q(schema)}."Motorcycle"`)).rows[0]
    const areaVariantSources = (await client.query(`SELECT count(*) FILTER (WHERE "serviceArea" ~* $1)::int AS "serviceArea", count(*) FILTER (WHERE description ~* $1)::int AS description, count(*) FILTER (WHERE "usageMode" ~* $1)::int AS "usageMode", count(*) FILTER (WHERE note ~* $1)::int AS note FROM ${q(schema)}."Motorcycle"`, ['jabodetabek|jakarta[[:space:]]*[-–—/][[:space:]]*tangerang|tangerang[[:space:]]*[-–—/][[:space:]]*jakarta'])).rows[0]
    const enums = (await client.query(`SELECT e.enumlabel AS value FROM pg_enum e JOIN pg_type t ON t.oid=e.enumtypid JOIN pg_namespace n ON n.oid=t.typnamespace WHERE n.nspname=$1 AND t.typname='MotorcycleStatus' ORDER BY e.enumsortorder`, [schema])).rows.map(row => row.value)
    const sequences = (await client.query('SELECT sequencename, last_value::text FROM pg_sequences WHERE schemaname=$1 ORDER BY sequencename', [schema])).rows
    await client.query('ROLLBACK')
    const result = { date: '2026-11-27', fingerprints, sequences, statuses, areaSources, areaVariantSources, enums }
    const beforePath = path.join(__dirname, '../business-data-before.json')
    if (process.argv.includes('--after')) {
      const before = JSON.parse(fs.readFileSync(beforePath, 'utf8'))
      result.businessDataUnchanged = JSON.stringify(before.fingerprints) === JSON.stringify(fingerprints)
      result.sourceSequencesUnchanged = JSON.stringify(before.sequences) === JSON.stringify(sequences)
      fs.writeFileSync(path.join(__dirname, '../business-data-after.json'), JSON.stringify(result, null, 2) + '\n')
      console.log(JSON.stringify({ businessDataUnchanged: result.businessDataUnchanged, sourceSequencesUnchanged: result.sourceSequencesUnchanged, areaSources, areaVariantSources, enums }))
      if (!result.businessDataUnchanged || !result.sourceSequencesUnchanged) process.exitCode = 1
    } else {
      fs.writeFileSync(beforePath, JSON.stringify(result, null, 2) + '\n', { flag: 'wx' })
      console.log(JSON.stringify({ statuses, areaSources, enums, baselineSaved: true }))
    }
  } finally { await client.end() }
}
main().catch(() => { console.error('Read-only business data verification failed; credentials were not printed.'); process.exitCode = 1 })
