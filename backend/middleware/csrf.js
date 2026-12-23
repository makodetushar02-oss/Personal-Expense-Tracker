import { getAllowedOrigins, SECURITY_CONFIG } from '../config/security.js'
import { constantTimeEqual } from '../utils/crypto.js'

/**
 * Extracts scheme + host + optional port from an Origin or Referer URL.
 */
function extractOrigin(headerValue) {
  if (!headerValue || typeof headerValue !== 'string') return ''
  try {
    return new URL(headerValue).origin
  } catch {
    return ''
  }
}

/**
 * Verifies Origin / Referer against the strict CORS allowlist and validates
 * the double-submit CSRF token on cookie-authenticated state-changing requests.
 */
export function verifyCsrf(req, res, next) {
  const allowedOrigins = getAllowedOrigins()
  const requestOrigin =
    extractOrigin(req.headers.origin) || extractOrigin(req.headers.referer)

  if (!requestOrigin || !allowedOrigins.includes(requestOrigin)) {
    return res.status(403).json({
      message: 'Forbidden: request origin is not allowed.',
    })
  }

  const cookieToken = req.cookies?.[SECURITY_CONFIG.csrf.cookieName]
  const headerToken = req.headers[SECURITY_CONFIG.csrf.headerName]

  if (
    typeof cookieToken !== 'string' ||
    typeof headerToken !== 'string' ||
    !cookieToken ||
    !constantTimeEqual(cookieToken, headerToken)
  ) {
    return res.status(403).json({
      message: 'Forbidden: invalid or missing CSRF token.',
    })
  }

  next()
}
