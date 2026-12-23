import jwt from 'jsonwebtoken'
import { SECURITY_CONFIG } from '../config/security.js'
import { generateOpaqueToken, generateUuid, hashToken } from '../utils/crypto.js'

function getJwtSecret() {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32) {
    throw new Error(
      'JWT_SECRET must be configured with at least 32 characters.'
    )
  }
  return secret
}

/**
 * Signs a short-lived access JWT containing user ID, session ID, and JWT ID.
 */
export function signAccessToken({ userId, sessionId }) {
  const secret = getJwtSecret()
  const jti = generateUuid()

  return jwt.sign(
    {
      userId,
      sid: sessionId,
    },
    secret,
    {
      algorithm: SECURITY_CONFIG.jwt.algorithm,
      expiresIn: SECURITY_CONFIG.jwt.accessTokenTtl,
      issuer: SECURITY_CONFIG.jwt.issuer,
      audience: SECURITY_CONFIG.jwt.audience,
      subject: userId,
      jwtid: jti,
    }
  )
}

/**
 * Verifies an access JWT against explicit algorithm, issuer, and audience.
 */
export function verifyAccessToken(token) {
  const secret = getJwtSecret()
  return jwt.verify(token, secret, {
    algorithms: [SECURITY_CONFIG.jwt.algorithm],
    issuer: SECURITY_CONFIG.jwt.issuer,
    audience: SECURITY_CONFIG.jwt.audience,
  })
}

/**
 * Generates an opaque refresh token paired with its SHA-256 hash.
 */
export function createRefreshTokenPair() {
  const rawToken = generateOpaqueToken(48)
  const tokenHash = hashToken(rawToken)
  const expiresAt = new Date(Date.now() + SECURITY_CONFIG.refreshToken.ttlMs)
  return { rawToken, tokenHash, expiresAt }
}
