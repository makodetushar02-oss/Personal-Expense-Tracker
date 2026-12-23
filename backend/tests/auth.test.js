import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import test from 'node:test'
import dotenv from 'dotenv'
import { closeDB, connectDB, query } from '../config/db.js'
import { SECURITY_CONFIG } from '../config/security.js'
import { createApp } from '../server.js'
import { requestPasswordReset } from '../services/auth.service.js'
import { setTestOtpEmailSender } from '../services/emailService.js'
import { hashToken } from '../utils/crypto.js'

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

function extractCookieValue(setCookieHeaders, cookieName) {
  const list = Array.isArray(setCookieHeaders)
    ? setCookieHeaders
    : setCookieHeaders
      ? [setCookieHeaders]
      : []
  for (const header of list) {
    if (header.startsWith(`${cookieName}=`)) {
      return header.split(';')[0].slice(cookieName.length + 1)
    }
  }
  return null
}

function getSetCookies(res) {
  if (typeof res.headers.getSetCookie === 'function') {
    return res.headers.getSetCookie()
  }
  const single = res.headers.get('set-cookie')
  return single ? [single] : []
}

async function startOtp(baseUrl, route, body) {
  const response = await fetch(`${baseUrl}/auth/${route}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
    body: JSON.stringify(body),
  })
  return { response, payload: await response.json() }
}

async function completeOtp(baseUrl, challengeId, email) {
  const code = sentOtps.get(email)
  assert.match(code || '', /^\d{6}$/)
  const response = await fetch(`${baseUrl}/auth/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
    body: JSON.stringify({ challengeId, code }),
  })
  return { response, payload: await response.json() }
}

async function registerAndVerify(baseUrl, name, email, password) {
  const start = await startOtp(baseUrl, 'register', { name, email, password })
  assert.equal(start.response.status, 202)
  const completed = await completeOtp(baseUrl, start.payload.challengeId, email)
  return { startResponse: start.response, ...completed }
}

async function loginAndVerify(baseUrl, email, password) {
  await query('DELETE FROM auth_otp_challenges WHERE email = $1', [email])
  const start = await startOtp(baseUrl, 'login', { email, password })
  assert.equal(start.response.status, 202)
  return completeOtp(baseUrl, start.payload.challengeId, email)
}

async function startTestServer() {
  await connectDB()
  const app = createApp()
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s))
  })
  const { port } = server.address()
  return { server, baseUrl: `http://127.0.0.1:${port}/api` }
}

test('Full auth lifecycle: register, HttpOnly refresh rotation, reuse detection, CSRF, logout-all, cross-user isolation, and password reset', async (t) => {
  const { server, baseUrl } = await startTestServer()

  t.after(async () => {
    for (const userId of createdUserIds) {
      await query('DELETE FROM users WHERE id = $1', [userId]).catch(() => {})
    }
    if (testEmails.length > 0) {
      await query(
        'DELETE FROM auth_otp_challenges WHERE email = ANY($1::text[])',
        [testEmails]
      )
    }
    await new Promise((resolve) => server.close(resolve))
    await closeDB()
  })

  const emailA = `sec-a-${randomUUID()}@example.com`
  const emailB = `sec-b-${randomUUID()}@example.com`
  testEmails.push(emailA, emailB)
  const passwordA = 'StrongPass!2026'
  const passwordB = 'AnotherPass!2026'

  // 1. Registration creates the user only after the emailed OTP is verified.
  const regStart = await startOtp(baseUrl, 'register', {
    name: 'Alice',
    email: emailA,
    password: passwordA,
  })
  assert.equal(regStart.response.status, 202)
  const pendingUser = await query('SELECT 1 FROM users WHERE email = $1', [
    emailA,
  ])
  assert.equal(pendingUser.rowCount, 0)

  const registeredCode = sentOtps.get(emailA)
  const wrongCode = registeredCode === '000000' ? '000001' : '000000'
  const rejectedOtp = await fetch(`${baseUrl}/auth/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: ORIGIN },
    body: JSON.stringify({
      challengeId: regStart.payload.challengeId,
      code: wrongCode,
    }),
  })
  assert.equal(rejectedOtp.status, 401)
  const { rows: failedChallenge } = await query(
    'SELECT attempts FROM auth_otp_challenges WHERE id = $1',
    [regStart.payload.challengeId]
  )
  assert.equal(failedChallenge[0].attempts, 1)

  // Verify HttpOnly cookie + DB hashed refresh token after OTP verification.
  const regResult = await completeOtp(
    baseUrl,
    regStart.payload.challengeId,
    emailA
  )
  const regRes = regResult.response
  assert.equal(regRes.status, 200)
  const regBody = regResult.payload
  assert.ok(regBody.accessToken)
  assert.ok(regBody.csrfToken)
  assert.equal(regBody.user.email, emailA)
  createdUserIds.push(regBody.user.id)

  const regCookies = getSetCookies(regRes)
  const refreshCookieHeader = regCookies.find((c) =>
    c.startsWith(`${SECURITY_CONFIG.refreshToken.cookieName}=`)
  )
  assert.ok(refreshCookieHeader)
  assert.match(refreshCookieHeader, /HttpOnly/i)
  assert.match(refreshCookieHeader, /Path=\/api\/auth/i)

  const rawRefresh1 = extractCookieValue(
    regCookies,
    SECURITY_CONFIG.refreshToken.cookieName
  )
  const csrfToken1 = extractCookieValue(
    regCookies,
    SECURITY_CONFIG.csrf.cookieName
  )
  assert.ok(rawRefresh1)
  assert.equal(csrfToken1, regBody.csrfToken)

  // Verify PostgreSQL stores only SHA-256 hash (not raw token)
  const { rows: sessionRows } = await query(
    'SELECT id, token_hash, family_id, revoked_at FROM user_sessions WHERE user_id = $1',
    [regBody.user.id]
  )
  assert.equal(sessionRows.length, 1)
  assert.equal(sessionRows[0].token_hash, hashToken(rawRefresh1))
  assert.notEqual(sessionRows[0].token_hash, rawRefresh1)

  // 2. Reject invalid token & unauthenticated requests
  const unauthRes = await fetch(`${baseUrl}/auth/me`)
  assert.equal(unauthRes.status, 401)
  const tamperedRes = await fetch(`${baseUrl}/auth/me`, {
    headers: { Authorization: `Bearer ${regBody.accessToken}tamper` },
  })
  assert.equal(tamperedRes.status, 401)

  // 3. Reject CSRF mismatch & disallowed Origin on /refresh
  const badOriginRes = await fetch(`${baseUrl}/auth/refresh`, {
    method: 'POST',
    headers: {
      Origin: 'https://evil.example.com',
      Cookie: `${SECURITY_CONFIG.refreshToken.cookieName}=${rawRefresh1}; ${SECURITY_CONFIG.csrf.cookieName}=${csrfToken1}`,
      'X-CSRF-Token': csrfToken1,
    },
  })
  assert.equal(badOriginRes.status, 403)

  const badCsrfRes = await fetch(`${baseUrl}/auth/refresh`, {
    method: 'POST',
    headers: {
      Origin: ORIGIN,
      Cookie: `${SECURITY_CONFIG.refreshToken.cookieName}=${rawRefresh1}; ${SECURITY_CONFIG.csrf.cookieName}=${csrfToken1}`,
      'X-CSRF-Token': 'wrong-csrf-token',
    },
  })
  assert.equal(badCsrfRes.status, 403)

  // 4. Valid refresh rotation
  const refreshRes = await fetch(`${baseUrl}/auth/refresh`, {
    method: 'POST',
    headers: {
      Origin: ORIGIN,
      Cookie: `${SECURITY_CONFIG.refreshToken.cookieName}=${rawRefresh1}; ${SECURITY_CONFIG.csrf.cookieName}=${csrfToken1}`,
      'X-CSRF-Token': csrfToken1,
    },
  })
  assert.equal(refreshRes.status, 200)
  const refreshBody = await refreshRes.json()
  assert.ok(refreshBody.accessToken)
  const rawRefresh2 = extractCookieValue(
    getSetCookies(refreshRes),
    SECURITY_CONFIG.refreshToken.cookieName
  )
  assert.ok(rawRefresh2)
  assert.notEqual(rawRefresh2, rawRefresh1)

  // 5. Concurrent refresh requests with rawRefresh2 -> one succeeds, one fails cleanly
  const [conc1, conc2] = await Promise.all([
    fetch(`${baseUrl}/auth/refresh`, {
      method: 'POST',
      headers: {
        Origin: ORIGIN,
        Cookie: `${SECURITY_CONFIG.refreshToken.cookieName}=${rawRefresh2}; ${SECURITY_CONFIG.csrf.cookieName}=${csrfToken1}`,
        'X-CSRF-Token': csrfToken1,
      },
    }),
    fetch(`${baseUrl}/auth/refresh`, {
      method: 'POST',
      headers: {
        Origin: ORIGIN,
        Cookie: `${SECURITY_CONFIG.refreshToken.cookieName}=${rawRefresh2}; ${SECURITY_CONFIG.csrf.cookieName}=${csrfToken1}`,
        'X-CSRF-Token': csrfToken1,
      },
    }),
  ])
  const statuses = [conc1.status, conc2.status].sort()
  assert.deepEqual(statuses, [200, 401])

  // Because the second concurrent call reused rawRefresh2 after rotation,
  // the entire family is now revoked (reuse detection!)
  const winningRes = conc1.status === 200 ? conc1 : conc2
  const rawRefresh3 = extractCookieValue(
    getSetCookies(winningRes),
    SECURITY_CONFIG.refreshToken.cookieName
  )
  const afterReuseRes = await fetch(`${baseUrl}/auth/refresh`, {
    method: 'POST',
    headers: {
      Origin: ORIGIN,
      Cookie: `${SECURITY_CONFIG.refreshToken.cookieName}=${rawRefresh3}; ${SECURITY_CONFIG.csrf.cookieName}=${csrfToken1}`,
      'X-CSRF-Token': csrfToken1,
    },
  })
  assert.equal(afterReuseRes.status, 401)

  // 6. Login, create transaction as User A, verify logout immediately revokes access token
  const loginAResult = await loginAndVerify(baseUrl, emailA, passwordA)
  const loginARes = loginAResult.response
  const loginABody = loginAResult.payload
  const loginACookies = getSetCookies(loginARes)
  const refreshA = extractCookieValue(
    loginACookies,
    SECURITY_CONFIG.refreshToken.cookieName
  )
  const csrfA = extractCookieValue(
    loginACookies,
    SECURITY_CONFIG.csrf.cookieName
  )

  const txCreateRes = await fetch(`${baseUrl}/transactions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${loginABody.accessToken}`,
    },
    body: JSON.stringify({
      title: 'Groceries',
      amount: 420.5,
      type: 'expense',
      category: 'Food',
      date: '2026-12-23',
    }),
  })
  assert.equal(txCreateRes.status, 201)
  const txCreated = await txCreateRes.json()

  // Register User B and verify cross-user isolation
  const regBResult = await registerAndVerify(
    baseUrl,
    'Bob',
    emailB,
    passwordB
  )
  const regBBody = regBResult.payload
  createdUserIds.push(regBBody.user.id)

  const crossRead = await fetch(`${baseUrl}/transactions/${txCreated.data.id}`, {
    headers: { Authorization: `Bearer ${regBBody.accessToken}` },
  })
  assert.equal(crossRead.status, 404)

  // 7. Logout revokes session immediately
  const logoutRes = await fetch(`${baseUrl}/auth/logout`, {
    method: 'POST',
    headers: {
      Origin: ORIGIN,
      Authorization: `Bearer ${loginABody.accessToken}`,
      Cookie: `${SECURITY_CONFIG.refreshToken.cookieName}=${refreshA}; ${SECURITY_CONFIG.csrf.cookieName}=${csrfA}`,
      'X-CSRF-Token': csrfA,
    },
  })
  assert.equal(logoutRes.status, 200)

  const meAfterLogout = await fetch(`${baseUrl}/auth/me`, {
    headers: { Authorization: `Bearer ${loginABody.accessToken}` },
  })
  assert.equal(meAfterLogout.status, 401)

  // 8. Logout-all revokes multiple active sessions
  const s1Result = await loginAndVerify(baseUrl, emailA, passwordA)
  const s1 = s1Result.payload
  const s2Result = await loginAndVerify(baseUrl, emailA, passwordA)
  const s2Res = s2Result.response
  const s2Body = s2Result.payload
  const s2Cookies = getSetCookies(s2Res)
  const s2Refresh = extractCookieValue(
    s2Cookies,
    SECURITY_CONFIG.refreshToken.cookieName
  )
  const s2Csrf = extractCookieValue(
    s2Cookies,
    SECURITY_CONFIG.csrf.cookieName
  )

  const logoutAllRes = await fetch(`${baseUrl}/auth/logout-all`, {
    method: 'POST',
    headers: {
      Origin: ORIGIN,
      Authorization: `Bearer ${s2Body.accessToken}`,
      Cookie: `${SECURITY_CONFIG.refreshToken.cookieName}=${s2Refresh}; ${SECURITY_CONFIG.csrf.cookieName}=${s2Csrf}`,
      'X-CSRF-Token': s2Csrf,
    },
  })
  assert.equal(logoutAllRes.status, 200)

  const s1After = await fetch(`${baseUrl}/auth/me`, {
    headers: { Authorization: `Bearer ${s1.accessToken}` },
  })
  assert.equal(s1After.status, 401)

  // 9. Password reset updates password and allows login with new password
  const resetIssued = await requestPasswordReset(emailA)
  assert.equal(resetIssued.issued, true)
  const newPassA = 'ResetPass!2027'
  const resetRes = await fetch(`${baseUrl}/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: resetIssued.rawResetToken, newPassword: newPassA }),
  })
  assert.equal(resetRes.status, 200)

  const oldLoginFail = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: emailA, password: passwordA }),
  })
  assert.equal(oldLoginFail.status, 401)

  await query('DELETE FROM auth_otp_challenges WHERE email = $1', [emailA])
  const newLoginOk = await fetch(`${baseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: emailA, password: newPassA }),
  })
  assert.equal(newLoginOk.status, 202)
  const newLoginBody = await newLoginOk.json()
  const newLoginComplete = await completeOtp(
    baseUrl,
    newLoginBody.challengeId,
    emailA
  )
  assert.equal(newLoginComplete.response.status, 200)
})
