import { getPool } from '../config/db.js'
import { isOtpMatch } from '../utils/otp.js'

function formatUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function createOtpChallenge({
  id,
  email,
  purpose,
  userId = null,
  name = null,
  passwordHash = null,
  codeHash,
}) {
  const { rows } = await getPool().query(
    `INSERT INTO auth_otp_challenges
       (id, email, purpose, user_id, name, password_hash, code_hash, expires_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, NOW() + INTERVAL '10 minutes')
     ON CONFLICT (email, purpose) DO UPDATE SET
       id = EXCLUDED.id,
       user_id = EXCLUDED.user_id,
       name = EXCLUDED.name,
       password_hash = EXCLUDED.password_hash,
       code_hash = EXCLUDED.code_hash,
       expires_at = EXCLUDED.expires_at,
       attempts = 0,
       created_at = NOW(),
       consumed_at = NULL
     WHERE auth_otp_challenges.created_at <= NOW() - INTERVAL '60 seconds'
     RETURNING id`,
    [id, email, purpose, userId, name, passwordHash, codeHash]
  )

  return rows[0] || null
}

export async function invalidateOtpChallenge(id) {
  await getPool().query(
    `UPDATE auth_otp_challenges
     SET consumed_at = NOW(), name = NULL, password_hash = NULL
     WHERE id = $1`,
    [id]
  )
}

export async function completeOtpChallenge({
  challengeId,
  code,
  otpSecret,
}) {
  const client = await getPool().connect()
  try {
    await client.query('BEGIN')
    const { rows } = await client.query(
      `SELECT id, email, purpose, user_id, name, password_hash, code_hash,
              expires_at, attempts, consumed_at
       FROM auth_otp_challenges
       WHERE id = $1
       FOR UPDATE`,
      [challengeId]
    )
    const challenge = rows[0]

    if (!challenge || challenge.consumed_at) {
      await client.query('COMMIT')
      return { status: 'invalid' }
    }

    if (new Date(challenge.expires_at) <= new Date() || challenge.attempts >= 5) {
      await client.query(
        `UPDATE auth_otp_challenges
         SET consumed_at = NOW(), name = NULL, password_hash = NULL
         WHERE id = $1`,
        [challengeId]
      )
      await client.query('COMMIT')
      return { status: 'invalid' }
    }

    if (!isOtpMatch(challengeId, code, challenge.code_hash, otpSecret)) {
      const attempts = challenge.attempts + 1
      await client.query(
        `UPDATE auth_otp_challenges
         SET attempts = $2,
             consumed_at = CASE WHEN $2 >= 5 THEN NOW() ELSE consumed_at END,
             name = CASE WHEN $2 >= 5 THEN NULL ELSE name END,
             password_hash = CASE WHEN $2 >= 5 THEN NULL ELSE password_hash END
         WHERE id = $1`,
        [challengeId, attempts]
      )
      await client.query('COMMIT')
      return { status: 'invalid' }
    }

    let user
    if (challenge.purpose === 'register') {
      const result = await client.query(
        `INSERT INTO users (name, email, password)
         VALUES ($1, $2, $3)
         RETURNING id, name, email, created_at, updated_at`,
        [challenge.name, challenge.email, challenge.password_hash]
      )
      user = formatUser(result.rows[0])
    } else {
      const result = await client.query(
        `SELECT id, name, email, created_at, updated_at
         FROM users
         WHERE id = $1`,
        [challenge.user_id]
      )
      if (!result.rows[0]) {
        await client.query(
          `UPDATE auth_otp_challenges
           SET consumed_at = NOW(), name = NULL, password_hash = NULL
           WHERE id = $1`,
          [challengeId]
        )
        await client.query('COMMIT')
        return { status: 'invalid' }
      }
      user = formatUser(result.rows[0])
    }

    await client.query(
      `UPDATE auth_otp_challenges
       SET consumed_at = NOW(), name = NULL, password_hash = NULL
       WHERE id = $1`,
      [challengeId]
    )
    await client.query('COMMIT')
    return { status: 'complete', user }
  } catch (error) {
    await client.query('ROLLBACK')
    if (error.code === '23505') {
      await client.query(
        `UPDATE auth_otp_challenges
         SET consumed_at = NOW(), name = NULL, password_hash = NULL
         WHERE id = $1`,
        [challengeId]
      )
      return { status: 'registered' }
    }
    throw error
  } finally {
    client.release()
  }
}
