import assert from 'node:assert/strict'
import test from 'node:test'
import { advanceDateByFrequency, getAppDateString } from '../utils/dateUtils.js'
import { validateRecurringInput } from '../validators/recurringValidator.js'
import { validateTransactionInput } from '../validators/transactionValidator.js'

test('monthly rules on 29th, 30th, and 31st return to anchor day after short months', () => {
  assert.equal(advanceDateByFrequency('2027-01-29', 'monthly', 29), '2027-02-28')
  assert.equal(advanceDateByFrequency('2027-02-28', 'monthly', 29), '2027-03-29')

  assert.equal(advanceDateByFrequency('2027-01-30', 'monthly', 30), '2027-02-28')
  assert.equal(advanceDateByFrequency('2027-02-28', 'monthly', 30), '2027-03-30')

  assert.equal(advanceDateByFrequency('2027-01-31', 'monthly', 31), '2027-02-28')
  assert.equal(advanceDateByFrequency('2027-02-28', 'monthly', 31), '2027-03-31')
  assert.equal(advanceDateByFrequency('2027-03-31', 'monthly', 31), '2027-04-30')
  assert.equal(advanceDateByFrequency('2027-04-30', 'monthly', 31), '2027-05-31')

  assert.equal(advanceDateByFrequency('2027-02-28', 'yearly', 29), '2028-02-29')
  // Pre-migration fallback when anchorDay is null/undefined
  assert.equal(advanceDateByFrequency('2027-03-15', 'monthly', null), '2027-04-15')
})

test('app date follows India time near midnight, not UTC', () => {
  delete process.env.APP_TIMEZONE
  assert.equal(getAppDateString(new Date('2026-12-24T18:29:59Z')), '2026-12-24')
  assert.equal(getAppDateString(new Date('2026-12-24T18:30:00Z')), '2026-12-25')
  assert.equal(getAppDateString(new Date('2026-12-31T20:00:00Z')), '2027-01-01')
})

test('invalid amounts (0, negative, 0.001, very large, text) are rejected', () => {
  for (const amount of [0, -10, 0.001, 1e12, 'abc', '']) {
    const txResult = validateTransactionInput({
      title: 'x',
      amount,
      type: 'expense',
      category: 'Food',
      date: '2026-12-24',
    })
    assert.equal(txResult.errors.length, 1)

    const recResult = validateRecurringInput({
      title: 'x',
      amount,
      type: 'expense',
      category: 'Food',
      frequency: 'monthly',
      nextRunDate: '2026-12-24',
    })
    assert.equal(recResult.errors.length, 1)
  }
})
