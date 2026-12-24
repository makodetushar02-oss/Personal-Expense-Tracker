import {
  clearAuthToken,
  getInMemoryAccessToken,
  getInMemoryCsrfToken,
  setAuthSession,
  setInMemoryCsrfToken,
} from '../utils/authHelpers'

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

let refreshPromise = null
let sessionExpiredHandler = null

export function setSessionExpiredHandler(handler) {
  sessionExpiredHandler = typeof handler === 'function' ? handler : null
}

function normalizeTransaction(tx) {
  return {
    ...tx,
    id: tx._id || tx.id,
  }
}

async function sendRequest(path, options = {}, token = getInMemoryAccessToken()) {
  const method = (options.method || 'GET').toUpperCase()
  const { headers: customHeaders = {}, ...fetchOptions } = options
  const csrfToken = getInMemoryCsrfToken()

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(csrfToken && !['GET', 'HEAD', 'OPTIONS'].includes(method)
      ? { 'x-csrf-token': csrfToken }
      : {}),
    ...customHeaders,
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...fetchOptions,
    method,
    credentials: 'include',
    headers,
  })

  const payload = await response.json().catch(() => ({}))
  return { response, payload }
}

function getRequestError(response, payload) {
  if (!response.ok) {
    const details = Array.isArray(payload.errors)
      ? payload.errors.join(' ')
      : payload.message
    const err = new Error(details || `Request failed (${response.status})`)
    err.status = response.status
    return err
  }
  return null
}

export async function ensureCsrfToken() {
  const existing = getInMemoryCsrfToken()
  if (existing) return existing

  const csrfResult = await sendRequest(
    '/auth/csrf-token',
    { method: 'GET' },
    null
  )
  const csrfError = getRequestError(csrfResult.response, csrfResult.payload)
  if (csrfError) throw csrfError

  setInMemoryCsrfToken(csrfResult.payload.csrfToken)
  return csrfResult.payload.csrfToken
}

async function performSessionRefresh() {
  await ensureCsrfToken()

  const result = await sendRequest(
    '/auth/refresh',
    { method: 'POST', body: JSON.stringify({}) },
    null
  )
  const error = getRequestError(result.response, result.payload)
  if (error) {
    clearAuthToken()
    if (sessionExpiredHandler) sessionExpiredHandler()
    throw error
  }

  setAuthSession(result.payload)
  return result.payload
}

// Tabs share one refresh cookie, so let only one tab rotate it at a time.
function refreshAcrossTabs() {
  if (globalThis.navigator?.locks) {
    return navigator.locks.request('pet-auth-refresh', performSessionRefresh)
  }
  return performSessionRefresh()
}

export function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = refreshAcrossTabs().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

const EXCLUDED_REFRESH_PATHS = new Set([
  '/auth/csrf',
  '/auth/csrf-token',
  '/auth/login',
  '/auth/register',
  '/auth/verify-otp',
  '/auth/refresh',
  '/auth/forgot-password',
  '/auth/reset-password',
])

export async function request(path, options = {}, hasRetried = false) {
  const method = (options.method || 'GET').toUpperCase()
  const needsCsrf =
    !['GET', 'HEAD', 'OPTIONS'].includes(method) &&
    path.startsWith('/auth/') &&
    !['/auth/login', '/auth/register', '/auth/forgot-password', '/auth/reset-password'].includes(path)

  if (needsCsrf) {
    await ensureCsrfToken()
  }

  const result = await sendRequest(path, options)

  if (
    result.response.status === 401 &&
    !hasRetried &&
    getInMemoryAccessToken() &&
    !EXCLUDED_REFRESH_PATHS.has(path)
  ) {
    await refreshSession()
    return request(path, options, true)
  }

  const error = getRequestError(result.response, result.payload)
  if (error) throw error

  if (result.payload.accessToken) {
    setAuthSession(result.payload)
  } else if (result.payload.csrfToken) {
    setInMemoryCsrfToken(result.payload.csrfToken)
  }

  return result.payload
}

export async function fetchTransactions() {
  const { data } = await request('/transactions')
  return data.map(normalizeTransaction)
}

export async function createTransaction(transaction) {
  const { data } = await request('/transactions', {
    method: 'POST',
    body: JSON.stringify(transaction),
  })
  return normalizeTransaction(data)
}

export async function updateTransaction(id, transaction) {
  const { data } = await request(`/transactions/${id}`, {
    method: 'PUT',
    body: JSON.stringify(transaction),
  })
  return normalizeTransaction(data)
}

export async function deleteTransaction(id) {
  await request(`/transactions/${id}`, {
    method: 'DELETE',
  })
}

export async function fetchBudgets(month) {
  const query = month ? `?month=${encodeURIComponent(month)}` : ''
  const { data } = await request(`/budgets${query}`)
  return data.map(normalizeTransaction)
}

export async function saveBudget(budget) {
  const { data } = await request('/budgets', {
    method: 'PUT',
    body: JSON.stringify(budget),
  })
  return normalizeTransaction(data)
}

export async function deleteBudget(id) {
  await request(`/budgets/${id}`, {
    method: 'DELETE',
  })
}

export async function fetchRecurringTransactions() {
  const { data } = await request('/recurring')
  return data.map(normalizeTransaction)
}

export async function createRecurringTransaction(rule) {
  const { data } = await request('/recurring', {
    method: 'POST',
    body: JSON.stringify(rule),
  })
  return normalizeTransaction(data)
}

export async function toggleRecurringTransaction(id, isActive) {
  const { data } = await request(`/recurring/${id}/toggle`, {
    method: 'PATCH',
    body: JSON.stringify({ isActive }),
  })
  return normalizeTransaction(data)
}

export async function processDueRecurringTransactions() {
  const { data } = await request('/recurring/process', {
    method: 'POST',
  })
  return {
    createdTransactions: (data.createdTransactions || []).map(
      normalizeTransaction
    ),
    updatedRules: (data.updatedRules || []).map(normalizeTransaction),
  }
}

export async function deleteRecurringTransaction(id) {
  await request(`/recurring/${id}`, {
    method: 'DELETE',
  })
}
