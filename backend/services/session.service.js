import { getPool, query } from '../config/db.js'
import { generateUuid, hashToken } from '../utils/crypto.js'
import { createRefreshTokenPair } from './token.service.js'

/**
 * Creates a new refresh-token session row in a fresh token family.
 */
export async function createSession(userId, client = null) {
  const executor = client || { query }
  const { rawToken, tokenHash, expiresAt } = createRefreshTokenPair()
  const familyId = generateUuid()

  const { rows } = await executor.query(
    `INSERT INTO user_sessions (user_id, token_hash, family_id, expires_at, last_used_at)
     VALUES ($1, $2, $3, $4, NOW())
     RETURNING id, user_id, family_id, expires_at, created_at`,
    [userId, tokenHash, familyId, expiresAt]
  )

  return {
    session: rows[0],
    refreshToken: rawToken,
  }
}

/**
 * Atomically rotates a refresh token inside a PostgreSQL transaction.
 * Detects reuse of already-revoked tokens and revokes the entire token family.
 */
export async function rotateRefreshSession(rawRefreshToken) {
  if (!rawRefreshToken || typeof rawRefreshToken !== 'string') {
    return { status: 'missing' }
  }

  const presentedHash = hashToken(rawRefreshToken)
  const client = await getPool().connect()

  try {
    await client.query('BEGIN')

    const { rows } = await client.query(
      `SELECT id, user_id, family_id, expires_at, revoked_at, replaced_by
       FROM user_sessions
       WHERE token_hash = $1
       FOR UPDATE`,
      [presentedHash]
    )

    if (rows.length === 0) {
      await client.query('COMMIT')
      return { status: 'invalid' }
    }

    const existing = rows[0]

    // Reuse detection: an already-revoked token was presented again -> revoke entire family
    if (existing.revoked_at !== null) {
      await client.query(
        `UPDATE user_sessions
         SET revoked_at = COALESCE(revoked_at, NOW())
         WHERE family_id = $1 AND revoked_at IS NULL`,
        [existing.family_id]
      )
      await client.query('COMMIT')
      return { status: 'reused', userId: existing.user_id, familyId: existing.family_id }
    }

    if (new Date(existing.expires_at).getTime() <= Date.now()) {
      await client.query(
        `UPDATE user_sessions
         SET revoked_at = NOW()
         WHERE id = $1 AND revoked_at IS NULL`,
        [existing.id]
      )
      await client.query('COMMIT')
      return { status: 'expired' }
    }

    const { rawToken: nextRawToken, tokenHash: nextHash, expiresAt } =
      createRefreshTokenPair()

    const { rows: nextRows } = await client.query(
      `INSERT INTO user_sessions (user_id, token_hash, family_id, expires_at, last_used_at)
       VALUES ($1, $2, $3, $4, NOW())
       RETURNING id, user_id, family_id, expires_at, created_at`,
      [existing.user_id, nextHash, existing.family_id, expiresAt]
    )

    const replacement = nextRows[0]

    await client.query(
      `UPDATE user_sessions
       SET revoked_at = NOW(),
           replaced_by = $1,
           last_used_at = NOW()
       WHERE id = $2`,
      [replacement.id, existing.id]
    )

    await client.query('COMMIT')
    return {
      status: 'rotated',
      userId: existing.user_id,
      session: replacement,
      refreshToken: nextRawToken,
    }
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

/**
 * Checks whether a session ID belongs to userId and has not been revoked or expired.
 */
export async function isSessionActive(sessionId, userId) {
  const { rowCount } = await query(
    `SELECT 1
     FROM user_sessions
     WHERE id = $1
       AND user_id = $2
       AND revoked_at IS NULL
       AND expires_at > NOW()
     LIMIT 1`,
    [sessionId, userId]
  )
  return rowCount > 0
}

/**
 * Revokes a single session by raw refresh token hash or session ID.
 */
export async function revokeSession({ rawRefreshToken = null, sessionId = null }) {
  if (rawRefreshToken) {
    const tokenHash = hashToken(rawRefreshToken)
    const { rowCount } = await query(
      `UPDATE user_sessions
       SET revoked_at = NOW()
       WHERE token_hash = $1 AND revoked_at IS NULL`,
      [tokenHash]
    )
    if (rowCount > 0) return true
  }

  if (sessionId) {
    const { rowCount } = await query(
      `UPDATE user_sessions
       SET revoked_at = NOW()
       WHERE id = $1 AND revoked_at IS NULL`,
      [sessionId]
    )
    return rowCount > 0
  }

  return false
}

/**
 * Revokes every active session for a given user (logout-all / password reset).
 */
export async function revokeAllUserSessions(userId, client = null) {
  const executor = client || { query }
  const { rowCount } = await executor.query(
    `UPDATE user_sessions
     SET revoked_at = NOW()
     WHERE user_id = $1 AND revoked_at IS NULL`,
    [userId]
  )
  return rowCount
}
