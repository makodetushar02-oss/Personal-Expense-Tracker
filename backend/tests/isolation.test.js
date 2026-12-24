import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import test from 'node:test'
import dotenv from 'dotenv'
import { closeDB, connectDB, query } from '../config/db.js'
import { createApp } from '../server.js'
import { setTestOtpEmailSender } from '../services/emailService.js'

dotenv.config()
process.env.NODE_ENV = 'test'
process.env.JWT_SECRET = 'test-only-jwt-secret-that-is-long-enough'
process.env.OTP_SECRET = 'test-only-otp-secret-that-is-long-enough'

const ORIGIN = 'http://localhost:5173'
const createdUserIds = []
const testEmails = []
const sentOtps = new Map()

setTestOtpEmailSender(async (email, code) => {
  sentOtps.set(email, code)
})

async function registerUser(baseUrl, name, email, password) {
  const startRes = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
    body: JSON.stringify({ name, email, password }),
  })
  assert.equal(startRes.status, 202)
  const startBody = await startRes.json()

  const code = sentOtps.get(email)
  assert.match(code || '', /^\d{6}$/)

  const verifyRes = await fetch(`${baseUrl}/auth/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
    body: JSON.stringify({ challengeId: startBody.challengeId, code }),
  })
  assert.equal(verifyRes.status, 200)
  return verifyRes.json()
}

test('Cross-user isolation: user B cannot read, edit, or delete user A records', async (t) => {
  await connectDB()
  const app = createApp()
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s))
  })
  const { port } = server.address()
  const baseUrl = `http://127.0.0.1:${port}/api`

  t.after(async () => {
    for (const userId of createdUserIds) {
      await query('DELETE FROM users WHERE id = $1', [userId]).catch(() => {})
    }
    if (testEmails.length > 0) {
      await query(
        'DELETE FROM auth_otp_challenges WHERE email = ANY($1::text[])',
        [testEmails]
      ).catch(() => {})
    }
    await new Promise((resolve) => server.close(resolve))
    await closeDB()
  })

  const emailA = `iso-a-${randomUUID()}@example.com`
  const emailB = `iso-b-${randomUUID()}@example.com`
  testEmails.push(emailA, emailB)

  const userA = await registerUser(baseUrl, 'Fake User A', emailA, 'FakePassA!2026')
  const userB = await registerUser(baseUrl, 'Fake User B', emailB, 'FakePassB!2026')
  createdUserIds.push(userA.user.id, userB.user.id)

  const authA = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${userA.accessToken}`,
  }
  const authB = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${userB.accessToken}`,
  }

  // User A creates a transaction, a budget, and a recurring rule.
  const txRes = await fetch(`${baseUrl}/transactions`, {
    method: 'POST',
    headers: authA,
    body: JSON.stringify({
      title: 'Fake Lunch',
      amount: 250,
      type: 'expense',
      category: 'Food',
      date: '2026-12-24',
    }),
  })
  assert.equal(txRes.status, 201)
  const { data: txA } = await txRes.json()

  const budgetRes = await fetch(`${baseUrl}/budgets`, {
    method: 'PUT',
    headers: authA,
    body: JSON.stringify({ month: '2026-12', category: 'Food', limit: 5000 }),
  })
  assert.equal(budgetRes.status, 200)
  const { data: budgetA } = await budgetRes.json()

  const recRes = await fetch(`${baseUrl}/recurring`, {
    method: 'POST',
    headers: authA,
    body: JSON.stringify({
      title: 'Fake Rent',
      amount: 12000,
      type: 'expense',
      category: 'Bills',
      frequency: 'monthly',
      nextRunDate: '2027-01-01',
    }),
  })
  assert.equal(recRes.status, 201)
  const { data: recA } = await recRes.json()

  // 1. Transactions: user B cannot read, edit, or delete user A's transaction.
  const listTxB = await fetch(`${baseUrl}/transactions`, { headers: authB })
  assert.equal(listTxB.status, 200)
  assert.equal((await listTxB.json()).data.length, 0)

  const readTxB = await fetch(`${baseUrl}/transactions/${txA.id}`, { headers: authB })
  assert.equal(readTxB.status, 404)

  const editTxB = await fetch(`${baseUrl}/transactions/${txA.id}`, {
    method: 'PUT',
    headers: authB,
    body: JSON.stringify({
      title: 'Tampered',
      amount: 999,
      type: 'expense',
      category: 'Food',
      date: '2026-12-24',
    }),
  })
  assert.equal(editTxB.status, 404)

  const deleteTxB = await fetch(`${baseUrl}/transactions/${txA.id}`, {
    method: 'DELETE',
    headers: authB,
  })
  assert.equal(deleteTxB.status, 404)

  // Confirm user A's transaction is untouched.
  const verifyTxA = await fetch(`${baseUrl}/transactions/${txA.id}`, { headers: authA })
  assert.equal(verifyTxA.status, 200)
  assert.equal((await verifyTxA.json()).data.title, 'Fake Lunch')

  // 2. Budgets: user B cannot read or delete user A's budget.
  const listBudgetsB = await fetch(`${baseUrl}/budgets?month=2026-12`, { headers: authB })
  assert.equal(listBudgetsB.status, 200)
  assert.equal((await listBudgetsB.json()).data.length, 0)

  const deleteBudgetB = await fetch(`${baseUrl}/budgets/${budgetA.id}`, {
    method: 'DELETE',
    headers: authB,
  })
  assert.equal(deleteBudgetB.status, 404)

  // 3. Recurring rules: user B cannot read, toggle, or delete user A's rule.
  const listRecB = await fetch(`${baseUrl}/recurring`, { headers: authB })
  assert.equal(listRecB.status, 200)
  assert.equal((await listRecB.json()).data.length, 0)

  const toggleRecB = await fetch(`${baseUrl}/recurring/${recA.id}/toggle`, {
    method: 'PATCH',
    headers: authB,
    body: JSON.stringify({ isActive: false }),
  })
  assert.equal(toggleRecB.status, 404)

  const deleteRecB = await fetch(`${baseUrl}/recurring/${recA.id}`, {
    method: 'DELETE',
    headers: authB,
  })
  assert.equal(deleteRecB.status, 404)
})
