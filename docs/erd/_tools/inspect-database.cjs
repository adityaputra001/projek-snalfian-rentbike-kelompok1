// Read schema metadata only. Never query application rows or print connection data.
const path = require('node:path')
const fs = require('node:fs')
const crypto = require('node:crypto')
const backend = path.resolve(__dirname, '../../../backend')
require(path.join(backend, 'node_modules/dotenv')).config({ path: path.join(backend, '.env'), quiet: true })
const { Client } = require(path.join(backend, 'node_modules/pg'))

async function main() {
  const url = new URL(process.env.DATABASE_URL)
  const schema = url.searchParams.get('schema') || 'public'
  const client = new Client({ connectionString: process.env.DATABASE_URL, options: '-c default_transaction_read_only=on', connectionTimeoutMillis: 7000 })
  await client.connect()
  try {
    await client.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY')
    const query = async (sql, values = []) => (await client.query(sql, values)).rows
    const tables = await query(`SELECT table_schema, table_name FROM information_schema.tables
      WHERE table_type = 'BASE TABLE' AND table_schema NOT IN ('pg_catalog', 'information_schema')
      AND table_schema NOT LIKE 'pg_%' ORDER BY table_schema, table_name`)
    const columns = await query(`SELECT c.table_schema, c.table_name, c.ordinal_position, c.column_name,
      c.data_type, c.udt_name, c.is_nullable, c.column_default, c.numeric_precision, c.numeric_scale,
      c.datetime_precision, c.character_maximum_length
      FROM information_schema.columns c JOIN information_schema.tables t USING (table_schema, table_name)
      WHERE t.table_type = 'BASE TABLE' AND c.table_schema NOT IN ('pg_catalog', 'information_schema')
      AND c.table_schema NOT LIKE 'pg_%' ORDER BY c.table_schema, c.table_name, c.ordinal_position`)
    const constraints = await query(`SELECT n.nspname AS table_schema, t.relname AS table_name,
      c.conname AS name, c.contype AS type, pg_get_constraintdef(c.oid, true) AS definition
      FROM pg_constraint c JOIN pg_class t ON t.oid=c.conrelid JOIN pg_namespace n ON n.oid=t.relnamespace
      WHERE n.nspname NOT IN ('pg_catalog', 'information_schema') AND n.nspname NOT LIKE 'pg_%'
      ORDER BY n.nspname, t.relname, c.conname`)
    const indexes = await query(`SELECT schemaname AS table_schema, tablename AS table_name,
      indexname AS name, indexdef AS definition FROM pg_indexes
      WHERE schemaname NOT IN ('pg_catalog', 'information_schema') AND schemaname NOT LIKE 'pg_%'
      ORDER BY schemaname, tablename, indexname`)
    const enums = await query(`SELECT n.nspname AS enum_schema, t.typname AS enum_name, e.enumlabel AS value,
      e.enumsortorder AS sort_order FROM pg_type t JOIN pg_enum e ON e.enumtypid=t.oid
      JOIN pg_namespace n ON n.oid=t.typnamespace WHERE n.nspname=$1 ORDER BY t.typname,e.enumsortorder`, [schema])
    const triggers = await query(`SELECT event_object_schema, event_object_table, trigger_name, action_statement
      FROM information_schema.triggers WHERE event_object_schema=$1`, [schema])
    const quotedSchema = '"' + schema.replaceAll('"', '""') + '"'
    const migrations = tables.some(t => t.table_schema === schema && t.table_name === '_prisma_migrations')
      ? await query(`SELECT migration_name, checksum, finished_at IS NOT NULL AS finished,
          rolled_back_at IS NOT NULL AS rolled_back FROM ${quotedSchema}."_prisma_migrations" ORDER BY migration_name`) : []
    const sourceRoot = path.resolve(backend, '..')
    const sources = ['backend/prisma/schema.prisma', 'backend/prisma.config.ts', 'backend/src/lib/prisma.js',
      ...fs.readdirSync(path.join(backend, 'prisma/migrations'), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => `backend/prisma/migrations/${e.name}/migration.sql`)]
      .map(file => ({ file, sha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(sourceRoot, file))).digest('hex') }))
    const result = { inspectionDate: '2026-11-26', method: 'PostgreSQL metadata in REPEATABLE READ READ ONLY transaction; no business rows read', applicationSchema: schema, tables, columns, constraints, indexes, enums, triggers, migrations, sources }
    fs.writeFileSync(path.join(__dirname, '../schema-evidence.json'), JSON.stringify(result, null, 2) + '\n')
    await client.query('ROLLBACK')
    console.log(JSON.stringify({ applicationSchema: schema, tables, columns: columns.length, constraints: constraints.length, indexes: indexes.length, migrations: migrations.map(m => ({ name: m.migration_name, finished: m.finished, rolledBack: m.rolled_back })) }))
  } finally { await client.end() }
}
main().catch(() => { console.error('Metadata inspection failed. No connection details or database rows disclosed.'); process.exitCode = 1 })
