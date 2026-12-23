import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildCategoryBreakdown,
  buildPeriodSpending,
} from '../src/utils/analyticsCalculations.js'
import { calculateBudgetUtilization } from '../src/utils/budgetCalculations.js'
import {
  getLocalDateString,
  getLocalMonthString,
  getWeekStartDate,
  isValidCalendarDate,
} from '../src/utils/dateUtils.js'
import { calculateSummary } from '../src/utils/financeSummary.js'

const SAMPLE = [
  { type: 'income', amount: 50000, category: 'Salary', date: '2026-12-01' },
  { type: 'expense', amount: 3200.1, category: 'Food', date: '2026-12-05' },
  { type: 'expense', amount: 800.2, category: 'Food', date: '2026-12-06' },
  { type: 'expense', amount: 1500, category: 'Bills', date: '2026-11-20' },
]

test('calculateSummary computes exact INR totals and current-month savings', () => {
  const summary = calculateSummary(SAMPLE, new Date('2026-12-23'))

  assert.equal(summary.totalIncome, 50000)
  assert.equal(summary.totalExpenses, 5500.3)
  assert.equal(summary.totalBalance, 44499.7)
  assert.equal(summary.monthlySavings, 45999.7)
})

test('buildPeriodSpending and buildCategoryBreakdown group expenses accurately', () => {
  const monthly = buildPeriodSpending(SAMPLE, 'monthly')
  assert.deepEqual(monthly, [
    { label: '2026-11', amount: 1500 },
    { label: '2026-12', amount: 4000.3 },
  ])

  const yearly = buildPeriodSpending(SAMPLE, 'yearly')
  assert.deepEqual(yearly, [{ label: '2026', amount: 5500.3 }])

  const categories = buildCategoryBreakdown(SAMPLE)
  assert.equal(categories[0].category, 'Food')
  assert.equal(categories[0].amount, 4000.3)
})

test('calculateBudgetUtilization flags warning at 80%+ and exceeded at 100%+', () => {
  const budgets = [
    { id: 'b1', category: 'Food', limit: 4500 },
    { id: 'b2', category: 'Overall', limit: 3500 },
  ]

  const result = calculateBudgetUtilization(budgets, SAMPLE, '2026-12')
  assert.equal(result[0].status, 'warning')
  assert.equal(result[1].status, 'exceeded')
})

test('dateUtils handles local dates, week boundaries, and leap-year validation', () => {
  const localLateNight = new Date(2026, 11, 23, 23, 59, 0)
  assert.equal(getLocalDateString(localLateNight), '2026-12-23')
  assert.equal(getLocalMonthString(localLateNight), '2026-12')
  assert.equal(getWeekStartDate('2026-12-23'), '2026-12-21')
  assert.equal(isValidCalendarDate('2024-02-29'), true)
  assert.equal(isValidCalendarDate('2026-02-29'), false)
})
