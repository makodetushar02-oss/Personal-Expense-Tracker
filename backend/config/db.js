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

    pool = new Pool({
      connectionString,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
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
 * Connects to PostgreSQL using DATABASE_URL and ensures required tables exist.
 */
export async function connectDB() {
  const client = await getPool().connect()
  try {
    await client.query('SELECT 1')
    const schemaPath = path.resolve(__dirname, '../db/schema.sql')
    const schemaSql = await fs.readFile(schemaPath, 'utf8')
    await client.query(schemaSql)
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
