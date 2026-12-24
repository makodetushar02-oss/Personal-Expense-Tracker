import { getLocalDateString } from './dateUtils'

function escapeCsvCell(value) {
  let str = String(value ?? '')
  // Stop spreadsheet apps from running user text as a formula.
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(str)) str = `'${str}`
  return `"${str.replace(/"/g, '""')}"`
}

/**
 * Exports a list of transactions to a downloadable CSV file.
 */
export function exportTransactionsToCsv(transactions) {
  const headers = ['Date', 'Title', 'Type', 'Category', 'Amount (INR)', 'Description']
  const rows = transactions.map((tx) => [
    tx.date,
    tx.title,
    tx.type,
    tx.category,
    tx.amount,
    tx.description || '',
  ])

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const today = getLocalDateString()

  link.href = url
  link.download = `transactions-${today}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
