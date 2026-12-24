import assert from 'node:assert/strict'
import test from 'node:test'
import { advanceDateByFrequency, getAppDateString } from '../utils/dateUtils.js'
import { validateTransactionInput } from '../validators/transactionValidator.js'

test('monthly rules return to their anchor day after short months', () => {
  assert.equal(advanceDateByFrequency('2027-01-31', 'monthly', 31), '2027-02-28')
  assert.equal(advanceDateByFrequency('2027-02-28', 'monthly', 31), '2027-03-31')
  assert.equal(advanceDateByFrequency('2027-02-28', 'yearly', 29), '2028-02-29')
})

test('app date follows India time, not UTC', () => {
  delete process.env.APP_TIMEZONE
  assert.equal(getAppDateString(new Date('2026-12-31T20:00:00Z')), '2027-01-01')
})

test('amounts the database cannot store are rejected', () => {
  for (const amount of [0.001, 1e12]) {
    const { errors } = validateTransactionInput({
      title: 'x', amount, type: 'expense', category: 'Food', date: '2026-12-24',
    })
    assert.equal(errors.length, 1)
  }
})
