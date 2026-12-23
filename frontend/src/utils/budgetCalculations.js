/**
 * Computes spent amount, remaining balance, utilization percentage,
 * and warning status ('ok' | 'warning' | 'exceeded') for each budget.
 */
export function calculateBudgetUtilization(budgets, transactions, month) {
  let totalMonthExpensePaise = 0
  const categoryExpensePaise = new Map()

  for (const tx of transactions) {
    if (
      tx.type !== 'expense' ||
      typeof tx.date !== 'string' ||
      !tx.date.startsWith(month)
    ) {
      continue
    }

    const paise = Math.round((Number(tx.amount) || 0) * 100)
    totalMonthExpensePaise += paise
    categoryExpensePaise.set(
      tx.category,
      (categoryExpensePaise.get(tx.category) || 0) + paise
    )
  }

  return budgets.map((budget) => {
    const spentPaise =
      budget.category === 'Overall'
        ? totalMonthExpensePaise
        : categoryExpensePaise.get(budget.category) || 0
    const limitPaise = Math.round((Number(budget.limit) || 0) * 100)
    const percentage =
      limitPaise > 0 ? Math.round((spentPaise / limitPaise) * 1000) / 10 : 0

    let status = 'ok'
    if (percentage >= 100) status = 'exceeded'
    else if (percentage >= 80) status = 'warning'

    return {
      ...budget,
      spent: spentPaise / 100,
      remaining: (limitPaise - spentPaise) / 100,
      percentage,
      status,
    }
  })
}
