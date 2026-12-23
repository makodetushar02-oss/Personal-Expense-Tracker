const LEGACY_TOKEN_KEY = 'expense_tracker_token'

let inMemoryAccessToken = null
let inMemoryCsrfToken = null

/**
 * Scrubs any legacy persisted tokens from browser storage.
 */
export function purgeLegacyTokenStorage() {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(LEGACY_TOKEN_KEY)
    window.sessionStorage.removeItem(LEGACY_TOKEN_KEY)
  } catch {
    // Ignore storage access errors in restricted environments
  }
}

export function getInMemoryAccessToken() {
  return inMemoryAccessToken
}

export function getInMemoryCsrfToken() {
  return inMemoryCsrfToken
}

export function setInMemoryCsrfToken(token) {
  inMemoryCsrfToken = token || null
}

export function setAuthSession({ accessToken, csrfToken }) {
  inMemoryAccessToken = accessToken || null
  if (csrfToken) {
    inMemoryCsrfToken = csrfToken
  }
  purgeLegacyTokenStorage()
}

export function clearAuthToken() {
  inMemoryAccessToken = null
  inMemoryCsrfToken = null
  purgeLegacyTokenStorage()
}
