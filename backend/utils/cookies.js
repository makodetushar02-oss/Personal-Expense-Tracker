import { SECURITY_CONFIG } from '../config/security.js'

function getRefreshCookieOptions() {
  return {
    httpOnly: true,
    secure: SECURITY_CONFIG.isProduction,
    sameSite: SECURITY_CONFIG.isProduction ? 'none' : 'lax',
    path: SECURITY_CONFIG.refreshToken.cookiePath,
  }
}

function getCsrfCookieOptions() {
  return {
    httpOnly: true,
    secure: SECURITY_CONFIG.isProduction,
    sameSite: SECURITY_CONFIG.isProduction ? 'none' : 'lax',
    path: SECURITY_CONFIG.csrf.cookiePath,
  }
}

/**
 * Sets the Secure HttpOnly refresh token cookie on /api/auth.
 */
export function setRefreshTokenCookie(res, rawToken) {
  res.cookie(SECURITY_CONFIG.refreshToken.cookieName, rawToken, {
    ...getRefreshCookieOptions(),
    maxAge: SECURITY_CONFIG.refreshToken.ttlMs,
  })
}

/**
 * Clears the refresh token cookie using matching cookie attributes.
 */
export function clearRefreshTokenCookie(res) {
  res.clearCookie(
    SECURITY_CONFIG.refreshToken.cookieName,
    getRefreshCookieOptions()
  )
}

/**
 * Sets the CSRF secret cookie scoped to /api/auth.
 */
export function setCsrfCookie(res, csrfToken) {
  res.cookie(SECURITY_CONFIG.csrf.cookieName, csrfToken, {
    ...getCsrfCookieOptions(),
    maxAge: SECURITY_CONFIG.refreshToken.ttlMs,
  })
}

/**
 * Clears the CSRF cookie using matching cookie attributes.
 */
export function clearCsrfCookie(res) {
  res.clearCookie(SECURITY_CONFIG.csrf.cookieName, getCsrfCookieOptions())
}
