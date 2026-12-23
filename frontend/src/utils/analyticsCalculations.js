function getWeekKey(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  const dayOfWeek = date.getUTCDay() || 7
  date.setUTCDate(date.getUTCDate() - dayOfWeek + 1)
  return date.toISOString().slice(0, 10)
}

function getPeriodKey(dateStr, period) {
  if (period === 'daily') return dateStr
  if (period === 'weekly') return `Wk ${getWeekKey(dateStr)}`
  if (period === 'monthly') return dateStr.slice(0, 7)
  if (period === 'yearly') return dateStr.slice(0, 4)
  return dateStr
}

/**
 * Aggregates expense spending by 'daily', 'weekly', 'monthly', or 'yearly' buckets.
 */
export function buildPeriodSpending(transactions, period = 'daily') {
  const buckets = new Map()

  for (const tx of transactions) {
    if (tx.type !== 'expense' || typeof tx.date !== 'string') continue
    const key = getPeriodKey(tx.date, period)
    const paise = Math.round((Number(tx.amount) || 0) * 100)
    buckets.set(key, (buckets.get(key) || 0) + paise)
  }

  return Array.from(buckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, paise]) => ({
      label,
      amount: paise / 100,
    }))
}

/**
 * Computes monthly income, expenses, and net savings sorted newest-first.
 */
export function buildMonthlySummaries(transactions) {
  const monthlyMap = new Map()

  for (const tx of transactions) {
    if (typeof tx.date !== 'string') continue
    const month = tx.date.slice(0, 7)
    if (!monthlyMap.has(month)) {
      monthlyMap.set(month, { incomePaise: 0, expensesPaise: 0 })
    }

    const paise = Math.round((Number(tx.amount) || 0) * 100)
    if (tx.type === 'income') {
      monthlyMap.get(month).incomePaise += paise
    } else if (tx.type === 'expense') {
      monthlyMap.get(month).expensesPaise += paise
    }
  }

  return Array.from(monthlyMap.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([month, { incomePaise, expensesPaise }]) => ({
      month,
      income: incomePaise / 100,
      expenses: expensesPaise / 100,
      savings: (incomePaise - expensesPaise) / 100,
    }))
}

/**
 * Computes category-wise expense totals and share percentage of total spending.
 */
export function buildCategoryBreakdown(transactions) {
  const categoryMap = new Map()
  let totalPaise = 0

  for (const tx of transactions) {
    if (tx.type !== 'expense') continue
    const paise = Math.round((Number(tx.amount) || 0) * 100)
    totalPaise += paise
    categoryMap.set(tx.category, (categoryMap.get(tx.category) || 0) + paise)
  }

  return Array.from(categoryMap.entries())
    .sort(([, a], [, b]) => b - a)
    .map(([category, paise]) => ({
      category,
      amount: paise / 100,
      percentage:
        totalPaise > 0 ? Math.round((paise / totalPaise) * 1000) / 10 : 0,
    }))
}
