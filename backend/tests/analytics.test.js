import assert from 'node:assert/strict'
import test from 'node:test'
import { advanceDateByFrequency } from '../models/RecurringTransaction.js'
import { buildTransactionSummary } from '../utils/analytics.js'
import {
  getLocalDateString,
  getLocalMonthString,
  isLeapYear,
  isValidCalendarDate,
  isValidYearMonth,
} from '../utils/dateUtils.js'
import { isValidUuid } from '../validators/idValidator.js'
import { validateRecurringInput } from '../validators/recurringValidator.js'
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

test('isValidUuid validates UUID strings and rejects invalid IDs', () => {
  assert.equal(isValidUuid('550e8400-e29b-41d4-a716-446655440000'), true)
  assert.equal(isValidUuid('not-a-uuid'), false)
  assert.equal(isValidUuid(''), false)
  assert.equal(isValidUuid(null), false)
})

test('validateRecurringInput and advanceDateByFrequency handle recurring rules', () => {
  const invalid = validateRecurringInput({
    title: '',
    amount: 0,
    type: 'expense',
    category: 'Salary',
    frequency: 'hourly',
    nextRunDate: 'invalid',
  })
  assert.equal(invalid.errors.length, 5)

  const valid = validateRecurringInput({
    title: 'House Rent',
    amount: 15000,
    type: 'expense',
    category: 'Bills',
    frequency: 'monthly',
    nextRunDate: '2026-12-01',
  })
  assert.equal(valid.errors.length, 0)
  assert.equal(advanceDateByFrequency('2026-12-01', 'daily'), '2026-12-02')
  assert.equal(advanceDateByFrequency('2026-12-01', 'weekly'), '2026-12-08')
  assert.equal(advanceDateByFrequency('2026-12-01', 'monthly'), '2027-01-01')
  assert.equal(advanceDateByFrequency('2026-12-01', 'yearly'), '2027-12-01')
})

test('dateUtils validates real calendar dates, leap years, and month-end clamping', () => {
  assert.equal(isLeapYear(2024), true)
  assert.equal(isLeapYear(2025), false)
  assert.equal(isLeapYear(2000), true)
  assert.equal(isLeapYear(1900), false)

  assert.equal(isValidCalendarDate('2024-02-29'), true)
  assert.equal(isValidCalendarDate('2025-02-29'), false)
  assert.equal(isValidCalendarDate('2026-04-31'), false)
  assert.equal(isValidCalendarDate('2026-13-01'), false)
  assert.equal(isValidYearMonth('2026-12'), true)
  assert.equal(isValidYearMonth('2026-13'), false)

  // Month-end and leap-year recurring clamping
  assert.equal(advanceDateByFrequency('2026-01-31', 'monthly'), '2026-02-28')
  assert.equal(advanceDateByFrequency('2024-01-31', 'monthly'), '2024-02-29')
  assert.equal(advanceDateByFrequency('2024-02-29', 'yearly'), '2025-02-28')

  // Reject impossible calendar dates in transaction validator
  const impossibleDate = validateTransactionInput({
    title: 'Rent',
    amount: 1000,
    type: 'expense',
    category: 'Bills',
    date: '2025-02-29',
  })
  assert.equal(impossibleDate.errors.length, 1)

  const sampleLocal = new Date(2026, 11, 23, 23, 55, 0)
  assert.equal(getLocalDateString(sampleLocal), '2026-12-23')
  assert.equal(getLocalMonthString(sampleLocal), '2026-12')
})
