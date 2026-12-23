import crypto from 'node:crypto'

/**
 * Generates a cryptographically strong random URL-safe opaque token.
 */
export function generateOpaqueToken(byteLength = 48) {
  return crypto.randomBytes(byteLength).toString('base64url')
}

/**
 * Returns the hex-encoded SHA-256 digest of a raw token.
 */
export function hashToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex')
}

/**
 * Generates a random UUID v4 identifier.
 */
export function generateUuid() {
  return crypto.randomUUID()
}

/**
 * Compares two strings in constant time to prevent timing side-channels.
 */
export function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  const bufA = Buffer.from(a, 'utf8')
  const bufB = Buffer.from(b, 'utf8')
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}
