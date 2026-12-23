/**
 * Calculates total income, total expenses, available balance, and
 * current-month savings from a list of transactions.
 * Sums in paise (integer) to avoid floating-point rounding errors.
 */
export function calculateSummary(transactions, referenceDate = new Date()) {
  const currentMonthPrefix = `${referenceDate.getFullYear()}-${String(
    referenceDate.getMonth() + 1
  ).padStart(2, '0')}`

  let totalIncomePaise = 0
  let totalExpensesPaise = 0
  let monthIncomePaise = 0
  let monthExpensesPaise = 0

  for (const tx of transactions) {
    const paise = Math.round((Number(tx.amount) || 0) * 100)
    const isCurrentMonth =
      typeof tx.date === 'string' && tx.date.startsWith(currentMonthPrefix)

    if (tx.type === 'income') {
      totalIncomePaise += paise
      if (isCurrentMonth) monthIncomePaise += paise
    } else if (tx.type === 'expense') {
      totalExpensesPaise += paise
      if (isCurrentMonth) monthExpensesPaise += paise
    }
  }

  return {
    totalIncome: totalIncomePaise / 100,
    totalExpenses: totalExpensesPaise / 100,
    totalBalance: (totalIncomePaise - totalExpensesPaise) / 100,
    monthlySavings: (monthIncomePaise - monthExpensesPaise) / 100,
  }
}
