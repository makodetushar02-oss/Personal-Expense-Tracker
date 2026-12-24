import bcrypt from 'bcryptjs'
import { getPool, query } from '../config/db.js'
import { SECURITY_CONFIG } from '../config/security.js'
import { createUser, findUserByEmail, findUserById } from '../models/User.js'
import { generateOpaqueToken, hashToken } from '../utils/crypto.js'
import {
  createSession,
  revokeAllUserSessions,
  revokeSession,
  rotateRefreshSession,
} from './session.service.js'
import { signAccessToken } from './token.service.js'

export function formatSafeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
  }
}

function createAuthError(message, statusCode = 400) {
  const err = new Error(message)
  err.statusCode = statusCode
  return err
}

export async function registerAccount({ name, email, password }) {
  const existing = await findUserByEmail(email)
  if (existing) {
    throw createAuthError('Unable to register with the provided details.', 409)
  }

  const hashedPassword = await bcrypt.hash(
    password,
    SECURITY_CONFIG.password.bcryptRounds
  )
  const user = await createUser({ name, email, password: hashedPassword })

  const { session, refreshToken } = await createSession(user.id)
  const accessToken = signAccessToken({
    userId: user.id,
    sessionId: session.id,
  })

  return {
    accessToken,
    refreshToken,
    user: formatSafeUser(user),
  }
}

export async function loginAccount({ email, password }) {
  const user = await findUserByEmail(email)
  if (!user) {
    throw createAuthError('Invalid email or password.', 401)
  }

  const isMatch = await bcrypt.compare(password, user.password)
  if (!isMatch) {
    throw createAuthError('Invalid email or password.', 401)
  }

  const { session, refreshToken } = await createSession(user.id)
  const accessToken = signAccessToken({
    userId: user.id,
    sessionId: session.id,
  })

  return {
    accessToken,
    refreshToken,
    user: formatSafeUser(user),
  }
}

export async function createAuthenticatedSession(user) {
  const { session, refreshToken } = await createSession(user.id)
  const accessToken = signAccessToken({
    userId: user.id,
    sessionId: session.id,
  })

  return {
    accessToken,
    refreshToken,
    user: formatSafeUser(user),
  }
}

export async function refreshAccountSession(rawRefreshToken) {
  const result = await rotateRefreshSession(rawRefreshToken)
  if (result.status !== 'rotated') {
    const message =
      result.status === 'reused'
        ? 'Refresh token reuse detected. Please sign in again.'
        : 'Invalid or expired refresh session.'
    throw createAuthError(message, 401)
  }

  const user = await findUserById(result.userId)
  if (!user) {
    await revokeAllUserSessions(result.userId)
    throw createAuthError('User account no longer exists.', 401)
  }

  const accessToken = signAccessToken({
    userId: user.id,
    sessionId: result.session.id,
  })

  return {
    accessToken,
    refreshToken: result.refreshToken,
    user: formatSafeUser(user),
  }
}

export async function logoutSingleSession({ rawRefreshToken, sessionId }) {
  await revokeSession({ rawRefreshToken, sessionId })
}

export async function logoutAllSessions(userId) {
  return revokeAllUserSessions(userId)
}

export async function requestPasswordReset(email) {
  const user = await findUserByEmail(email)
  if (!user) {
    return { issued: false }
  }

  const rawResetToken = generateOpaqueToken(32)
  const tokenHash = hashToken(rawResetToken)
  const expiresAt = new Date(Date.now() + SECURITY_CONFIG.passwordReset.ttlMs)

  await query(
    `INSERT INTO password_resets (user_id, token_hash, expires_at)
     VALUES ($1, $2, $3)`,
    [user.id, tokenHash, expiresAt]
  )

  return {
    issued: true,
    rawResetToken,
  }
}

export async function resetAccountPassword({ token, newPassword }) {
  const tokenHash = hashToken(token)
  const hashedPassword = await bcrypt.hash(
    newPassword,
    SECURITY_CONFIG.password.bcryptRounds
  )

  const client = await getPool().connect()
  try {
    await client.query('BEGIN')

    const { rows } = await client.query(
      `SELECT id, user_id, expires_at, used_at
       FROM password_resets
       WHERE token_hash = $1
       FOR UPDATE`,
      [tokenHash]
    )

    if (rows.length === 0) {
      throw createAuthError('Invalid or expired password reset token.', 400)
    }

    const record = rows[0]
    if (record.used_at !== null || new Date(record.expires_at).getTime() <= Date.now()) {
      throw createAuthError('Invalid or expired password reset token.', 400)
    }

    await client.query(
      `UPDATE users
       SET password = $1, updated_at = NOW()
       WHERE id = $2`,
      [hashedPassword, record.user_id]
    )

    await client.query(
      `UPDATE password_resets
       SET used_at = NOW()
       WHERE id = $1`,
      [record.id]
    )

    await revokeAllUserSessions(record.user_id, client)
    await client.query('COMMIT')
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

export async function changeAccountPassword({
  userId,
  currentPassword,
  newPassword,
}) {
  const userSummary = await findUserById(userId)
  if (!userSummary) {
    throw createAuthError('User not found.', 404)
  }

  const user = await findUserByEmail(userSummary.email)
  const isMatch = await bcrypt.compare(currentPassword, user.password)
  if (!isMatch) {
    throw createAuthError('Current password is incorrect.', 400)
  }

  const hashedPassword = await bcrypt.hash(
    newPassword,
    SECURITY_CONFIG.password.bcryptRounds
  )

  const client = await getPool().connect()
  try {
    await client.query('BEGIN')

    await client.query(
      `UPDATE users
       SET password = $1, updated_at = NOW()
       WHERE id = $2`,
      [hashedPassword, userId]
    )

    await revokeAllUserSessions(userId, client)
    const { session, refreshToken } = await createSession(userId, client)

    await client.query('COMMIT')

    const accessToken = signAccessToken({
      userId,
      sessionId: session.id,
    })

    return {
      accessToken,
      refreshToken,
      user: formatSafeUser(user),
    }
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}
