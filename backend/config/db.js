import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'

const { Pool } = pg
const __dirname = path.dirname(fileURLToPath(import.meta.url))

let pool = null

/**
 * Returns the shared PostgreSQL connection pool.
 */
export function getPool() {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL
    if (!connectionString) {
      throw new Error('DATABASE_URL is not defined in .env')
    }

    const useSsl =
      process.env.PGSSL === 'true' ||
      connectionString.includes('sslmode=require')

    const rejectUnauthorized =
      process.env.PGSSL_REJECT_UNAUTHORIZED !== 'false'

    pool = new Pool({
      connectionString,
      ssl: useSsl ? { rejectUnauthorized } : false,
    })
  }
  return pool
}

/**
 * Executes a parameterized SQL query against the PostgreSQL pool.
 */
export async function query(text, params = []) {
  return getPool().query(text, params)
}

/**
 * Applies SQL files in backend/migrations in lexical order once each.
 */
export async function runMigrations(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      filename TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `)

  const migrationsDir = path.resolve(__dirname, '../migrations')
  const files = (await fs.readdir(migrationsDir))
    .filter((f) => f.endsWith('.sql'))
    .sort()

  for (const filename of files) {
    const { rowCount } = await client.query(
      'SELECT 1 FROM schema_migrations WHERE filename = $1 LIMIT 1',
      [filename]
    )
    if (rowCount > 0) continue

    const sql = await fs.readFile(path.join(migrationsDir, filename), 'utf8')
    await client.query('BEGIN')
    try {
      await client.query(sql)
      await client.query(
        'INSERT INTO schema_migrations (filename) VALUES ($1)',
        [filename]
      )
      await client.query('COMMIT')
    } catch (err) {
      await client.query('ROLLBACK')
      throw err
    }
  }
}

/**
 * Connects to PostgreSQL using DATABASE_URL and ensures schema + migrations are applied.
 */
export async function connectDB() {
  const client = await getPool().connect()
  const SCHEMA_LOCK_ID = 741281
  try {
    await client.query('SELECT 1')
    await client.query('SELECT pg_advisory_lock($1)', [SCHEMA_LOCK_ID])
    try {
      const schemaPath = path.resolve(__dirname, '../db/schema.sql')
      const schemaSql = await fs.readFile(schemaPath, 'utf8')
      await client.query(schemaSql)
      await runMigrations(client)
    } finally {
      await client.query('SELECT pg_advisory_unlock($1)', [SCHEMA_LOCK_ID]).catch(() => {})
    }
    console.log('PostgreSQL connected and schema verified')
  } finally {
    client.release()
  }
}

/**
 * Closes the PostgreSQL connection pool.
 */
export async function closeDB() {
  if (pool) {
    await pool.end()
    pool = null
  }
}
