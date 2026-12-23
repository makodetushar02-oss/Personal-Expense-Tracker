import assert from 'node:assert/strict'
import test from 'node:test'
import { buildTransactionSummary } from '../utils/analytics.js'
import { validateTransactionInput } from '../validators/transactionValidator.js'

test('buildTransactionSummary avoids floating-point drift and computes totals', () => {
  const sample = [
    { type: 'income', amount: 1000.1, category: 'Salary', date: '2026-12-01' },
    { type: 'income', amount: 500.2, category: 'Freelance', date: '2026-12-02' },
    { type: 'expense', amount: 300.15, category: 'Food', date: '2026-12-05' },
    { type: 'expense', amount: 100.05, category: 'Transport', date: '2026-12-06' },
  ]

  const result = buildTransactionSummary(sample, new Date('2026-12-23'))

  assert.equal(result.totals.totalIncome, 1500.3)
  assert.equal(result.totals.totalExpenses, 400.2)
  assert.equal(result.totals.availableBalance, 1100.1)
  assert.equal(result.totals.monthlySavings, 1100.1)
  assert.equal(result.monthly[0].month, '2026-12')
  assert.equal(result.categorySpending[0].category, 'Food')
})

test('validateTransactionInput rejects invalid payloads and accepts valid ones', () => {
  const invalid = validateTransactionInput({
    title: '   ',
    amount: -50,
    type: 'transfer',
    category: 'Unknown',
    date: '23-12-2026',
  })
  assert.equal(invalid.errors.length, 5)

  const valid = validateTransactionInput({
    title: '  Groceries ',
    amount: '450.5',
    type: 'expense',
    category: 'Food',
    date: '2026-12-23',
    description: ' Weekly items ',
  })
  assert.equal(valid.errors.length, 0)
  assert.equal(valid.data.title, 'Groceries')
  assert.equal(valid.data.amount, 450.5)
  assert.equal(valid.data.description, 'Weekly items')
})
