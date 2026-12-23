import { query } from '../config/db.js'
import { EXPENSE_CATEGORIES } from '../validators/transactionValidator.js'

export const BUDGET_CATEGORIES = ['Overall', ...EXPENSE_CATEGORIES]

function formatBudgetRow(row) {
  if (!row) return null
  return {
    id: row.id,
    userId: row.user_id,
    month: row.month,
    category: row.category,
    limit: Number(row.limit_amount),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function findBudgetsByUserAndMonth(userId, month) {
  const { rows } = await query(
    `SELECT id, user_id, month, category, limit_amount, created_at, updated_at
     FROM budgets
     WHERE user_id = $1 AND month = $2
     ORDER BY category ASC`,
    [userId, month]
  )
  return rows.map(formatBudgetRow)
}

export async function upsertBudget({ userId, month, category, limit }) {
  const { rows } = await query(
    `INSERT INTO budgets (user_id, month, category, limit_amount)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id, month, category)
     DO UPDATE SET
       limit_amount = EXCLUDED.limit_amount,
       updated_at = NOW()
     RETURNING id, user_id, month, category, limit_amount, created_at, updated_at`,
    [userId, month, category, limit]
  )
  return formatBudgetRow(rows[0])
}

export async function deleteBudgetById(id, userId) {
  const { rows } = await query(
    `DELETE FROM budgets
     WHERE id = $1 AND user_id = $2
     RETURNING id, user_id, month, category, limit_amount, created_at, updated_at`,
    [id, userId]
  )
  return formatBudgetRow(rows[0])
}
