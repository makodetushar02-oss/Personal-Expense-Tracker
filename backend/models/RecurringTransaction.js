import { getPool, query } from '../config/db.js'

const MAX_CATCHUP_RUNS = 24

function formatRecurringRow(row) {
  if (!row) return null
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    amount: Number(row.amount),
    type: row.type,
    category: row.category,
    description: row.description,
    frequency: row.frequency,
    nextRunDate: row.next_run_date,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

/**
 * Computes the next YYYY-MM-DD date after advancing by one frequency period.
 */
export function advanceDateByFrequency(dateStr, frequency) {
  const [year, month, day] = dateStr.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))

  if (frequency === 'daily') {
    date.setUTCDate(date.getUTCDate() + 1)
  } else if (frequency === 'weekly') {
    date.setUTCDate(date.getUTCDate() + 7)
  } else if (frequency === 'monthly') {
    date.setUTCMonth(date.getUTCMonth() + 1)
  } else if (frequency === 'yearly') {
    date.setUTCFullYear(date.getUTCFullYear() + 1)
  }

  return date.toISOString().slice(0, 10)
}

export async function findRecurringByUser(userId) {
  const { rows } = await query(
    `SELECT id, user_id, title, amount, type, category, description, frequency, next_run_date, is_active, created_at, updated_at
     FROM recurring_transactions
     WHERE user_id = $1
     ORDER BY is_active DESC, next_run_date ASC, created_at DESC`,
    [userId]
  )
  return rows.map(formatRecurringRow)
}

export async function createRecurring({
  userId,
  title,
  amount,
  type,
  category,
  description,
  frequency,
  nextRunDate,
}) {
  const { rows } = await query(
    `INSERT INTO recurring_transactions (user_id, title, amount, type, category, description, frequency, next_run_date)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id, user_id, title, amount, type, category, description, frequency, next_run_date, is_active, created_at, updated_at`,
    [userId, title, amount, type, category, description, frequency, nextRunDate]
  )
  return formatRecurringRow(rows[0])
}

export async function toggleRecurringActive(id, userId, isActive) {
  const { rows } = await query(
    `UPDATE recurring_transactions
     SET is_active = $1, updated_at = NOW()
     WHERE id = $2 AND user_id = $3
     RETURNING id, user_id, title, amount, type, category, description, frequency, next_run_date, is_active, created_at, updated_at`,
    [isActive, id, userId]
  )
  return formatRecurringRow(rows[0])
}

export async function deleteRecurringById(id, userId) {
  const { rows } = await query(
    `DELETE FROM recurring_transactions
     WHERE id = $1 AND user_id = $2
     RETURNING id, user_id, title, amount, type, category, description, frequency, next_run_date, is_active, created_at, updated_at`,
    [id, userId]
  )
  return formatRecurringRow(rows[0])
}

/**
 * Generates transactions for all active recurring rules whose next_run_date <= asOfDate,
 * advancing each rule's next_run_date inside a database transaction.
 */
export async function processDueRecurring(userId, asOfDate) {
  const client = await getPool().connect()
  const createdTransactions = []
  const updatedRules = []

  try {
    await client.query('BEGIN')

    const { rows: dueRules } = await client.query(
      `SELECT id, user_id, title, amount, type, category, description, frequency, next_run_date, is_active
       FROM recurring_transactions
       WHERE user_id = $1 AND is_active = TRUE AND next_run_date <= $2
       FOR UPDATE`,
      [userId, asOfDate]
    )

    for (const rule of dueRules) {
      let currentRunDate = rule.next_run_date
      let runs = 0

      while (currentRunDate <= asOfDate && runs < MAX_CATCHUP_RUNS) {
        const { rows: txRows } = await client.query(
          `INSERT INTO transactions (user_id, title, amount, type, category, description, date)
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           RETURNING id, user_id, title, amount, type, category, description, date, created_at, updated_at`,
          [
            userId,
            rule.title,
            rule.amount,
            rule.type,
            rule.category,
            rule.description || `Recurring (${rule.frequency})`,
            currentRunDate,
          ]
        )

        const tx = txRows[0]
        createdTransactions.push({
          id: tx.id,
          userId: tx.user_id,
          title: tx.title,
          amount: Number(tx.amount),
          type: tx.type,
          category: tx.category,
          description: tx.description,
          date: tx.date,
          createdAt: tx.created_at,
          updatedAt: tx.updated_at,
        })

        currentRunDate = advanceDateByFrequency(currentRunDate, rule.frequency)
        runs += 1
      }

      const { rows: updated } = await client.query(
        `UPDATE recurring_transactions
         SET next_run_date = $1, updated_at = NOW()
         WHERE id = $2
         RETURNING id, user_id, title, amount, type, category, description, frequency, next_run_date, is_active, created_at, updated_at`,
        [currentRunDate, rule.id]
      )
      updatedRules.push(formatRecurringRow(updated[0]))
    }

    await client.query('COMMIT')
    return { createdTransactions, updatedRules }
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}
