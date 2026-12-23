import { randomUUID } from 'node:crypto'

const transactions = []

export function getAllTransactions() {
  return [...transactions].sort((a, b) => b.date.localeCompare(a.date))
}

export function getTransactionById(id) {
  return transactions.find((tx) => tx._id === id) || null
}

export function createTransaction(data) {
  const now = new Date().toISOString()
  const record = {
    _id: randomUUID(),
    ...data,
    createdAt: now,
    updatedAt: now,
  }
  transactions.push(record)
  return record
}

export function updateTransaction(id, data) {
  const index = transactions.findIndex((tx) => tx._id === id)
  if (index === -1) return null

  const updated = {
    ...transactions[index],
    ...data,
    updatedAt: new Date().toISOString(),
  }
  transactions[index] = updated
  return updated
}

export function deleteTransaction(id) {
  const index = transactions.findIndex((tx) => tx._id === id)
  if (index === -1) return null

  const [removed] = transactions.splice(index, 1)
  return removed
}
