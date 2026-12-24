import { getAppDateString, getLocalMonthString } from './dateUtils.js'

/**
 * Computes overall totals, monthly summaries, and category-wise expense
 * breakdown from an array of transaction documents.
 * Uses integer paise math to avoid floating-point rounding errors.
 */
export function buildTransactionSummary(transactions, referenceDate) {
  const currentMonth = referenceDate
    ? getLocalMonthString(referenceDate)
    : getAppDateString().slice(0, 7)

  let totalIncomePaise = 0
  let totalExpensesPaise = 0
  let currentMonthIncomePaise = 0
  let currentMonthExpensesPaise = 0

  const monthlyMap = new Map()
  const categoryMap = new Map()

  for (const tx of transactions) {
    const paise = Math.round((Number(tx.amount) || 0) * 100)
    const monthKey = typeof tx.date === 'string' ? tx.date.slice(0, 7) : ''

    if (monthKey && !monthlyMap.has(monthKey)) {
      monthlyMap.set(monthKey, { incomePaise: 0, expensesPaise: 0 })
    }

    if (tx.type === 'income') {
      totalIncomePaise += paise
      if (monthKey === currentMonth) currentMonthIncomePaise += paise
      if (monthKey) monthlyMap.get(monthKey).incomePaise += paise
    } else if (tx.type === 'expense') {
      totalExpensesPaise += paise
      if (monthKey === currentMonth) currentMonthExpensesPaise += paise
      if (monthKey) monthlyMap.get(monthKey).expensesPaise += paise
      categoryMap.set(tx.category, (categoryMap.get(tx.category) || 0) + paise)
    }
  }

  const monthly = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([month, values]) => ({
      month,
      income: values.incomePaise / 100,
      expenses: values.expensesPaise / 100,
      savings: (values.incomePaise - values.expensesPaise) / 100,
    }))

  const categorySpending = Array.from(categoryMap.entries())
    .sort(([, a], [, b]) => b - a)
    .map(([category, paise]) => ({
      category,
      amount: paise / 100,
      percentage:
        totalExpensesPaise > 0
          ? Math.round((paise / totalExpensesPaise) * 1000) / 10
          : 0,
    }))

  const savingsRate =
    totalIncomePaise > 0
      ? Math.round(
          ((totalIncomePaise - totalExpensesPaise) / totalIncomePaise) * 1000
        ) / 10
      : 0

  return {
    totals: {
      totalIncome: totalIncomePaise / 100,
      totalExpenses: totalExpensesPaise / 100,
      availableBalance: (totalIncomePaise - totalExpensesPaise) / 100,
      monthlySavings: (currentMonthIncomePaise - currentMonthExpensesPaise) / 100,
      savingsRate,
    },
    monthly,
    categorySpending,
  }
}
