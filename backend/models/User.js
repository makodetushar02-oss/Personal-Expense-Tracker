import { query } from '../config/db.js'

function formatUserRow(row, includePassword = false) {
  if (!row) return null
  const user = {
    id: row.id,
    name: row.name,
    email: row.email,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
  if (includePassword) {
    user.password = row.password
  }
  return user
}

export async function findUserByEmail(email) {
  const { rows } = await query(
    `SELECT id, name, email, password, created_at, updated_at
     FROM users
     WHERE email = $1
     LIMIT 1`,
    [email]
  )
  return formatUserRow(rows[0], true)
}

export async function findUserById(id) {
  const { rows } = await query(
    `SELECT id, name, email, created_at, updated_at
     FROM users
     WHERE id = $1
     LIMIT 1`,
    [id]
  )
  return formatUserRow(rows[0], false)
}

export async function createUser({ name, email, password }) {
  const { rows } = await query(
    `INSERT INTO users (name, email, password)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, created_at, updated_at`,
    [name, email, password]
  )
  return formatUserRow(rows[0], false)
}
