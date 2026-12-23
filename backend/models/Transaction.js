import { query } from '../config/db.js'

function formatTransactionRow(row) {
  if (!row) return null
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    amount: Number(row.amount),
    type: row.type,
    category: row.category,
    description: row.description,
    date: row.date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function findTransactionsByUser(userId) {
  const { rows } = await query(
    `SELECT id, user_id, title, amount, type, category, description, date, created_at, updated_at
     FROM transactions
     WHERE user_id = $1
     ORDER BY date DESC, created_at DESC`,
    [userId]
  )
  return rows.map(formatTransactionRow)
}

export async function findTransactionById(id, userId) {
  const { rows } = await query(
    `SELECT id, user_id, title, amount, type, category, description, date, created_at, updated_at
     FROM transactions
     WHERE id = $1 AND user_id = $2
     LIMIT 1`,
    [id, userId]
  )
  return formatTransactionRow(rows[0])
}

export async function createTransaction({
  userId,
  title,
  amount,
  type,
  category,
  description,
  date,
}) {
  const { rows } = await query(
    `INSERT INTO transactions (user_id, title, amount, type, category, description, date)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, user_id, title, amount, type, category, description, date, created_at, updated_at`,
    [userId, title, amount, type, category, description, date]
  )
  return formatTransactionRow(rows[0])
}

export async function updateTransactionById(
  id,
  userId,
  { title, amount, type, category, description, date }
) {
  const { rows } = await query(
    `UPDATE transactions
     SET title = $1,
         amount = $2,
         type = $3,
         category = $4,
         description = $5,
         date = $6,
         updated_at = NOW()
     WHERE id = $7 AND user_id = $8
     RETURNING id, user_id, title, amount, type, category, description, date, created_at, updated_at`,
    [title, amount, type, category, description, date, id, userId]
  )
  return formatTransactionRow(rows[0])
}

export async function deleteTransactionById(id, userId) {
  const { rows } = await query(
    `DELETE FROM transactions
     WHERE id = $1 AND user_id = $2
     RETURNING id, user_id, title, amount, type, category, description, date, created_at, updated_at`,
    [id, userId]
  )
  return formatTransactionRow(rows[0])
}
