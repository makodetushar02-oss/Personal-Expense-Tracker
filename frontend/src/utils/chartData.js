import { calculateSummary } from './financeSummary'

/**
 * Builds bar chart data comparing total income and total expenses.
 */
export function buildIncomeVsExpenseData(transactions) {
  const { totalIncome, totalExpenses } = calculateSummary(transactions)

  return [
    { name: 'Income', amount: totalIncome },
    { name: 'Expenses', amount: totalExpenses },
  ]
}

/**
 * Groups expense transactions by category and returns totals sorted descending.
 * Sums in paise to prevent floating-point rounding drift.
 */
export function buildCategorySpendingData(transactions) {
  const totalsPaise = new Map()

  for (const tx of transactions) {
    if (tx.type !== 'expense') continue
    const paise = Math.round((Number(tx.amount) || 0) * 100)
    totalsPaise.set(tx.category, (totalsPaise.get(tx.category) || 0) + paise)
  }

  return Array.from(totalsPaise.entries())
    .map(([category, paise]) => ({
      category,
      amount: paise / 100,
    }))
    .sort((a, b) => b.amount - a.amount)
}
