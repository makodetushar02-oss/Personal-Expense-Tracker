const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
let accessToken = null
let csrfToken = null
let refreshPromise = null

export function setAuthSession(session) {
  accessToken = session.accessToken
  csrfToken = session.csrfToken
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem('expense_tracker_token')
  }
}

export function clearAuthToken() {
  accessToken = null
  csrfToken = null
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem('expense_tracker_token')
  }
}

function normalizeTransaction(tx) {
  return {
    ...tx,
    id: tx._id || tx.id,
  }
}

async function sendRequest(path, options = {}, token = accessToken) {
  const method = (options.method || 'GET').toUpperCase()
  const { headers: customHeaders = {}, ...fetchOptions } = options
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
    return new Error(details || `Request failed (${response.status})`)
  }
  return null
}

async function request(path, options = {}) {
  let result = await sendRequest(path, options)
  const excludedPaths = [
    '/auth/csrf-token',
    '/auth/login',
    '/auth/register',
    '/auth/verify-otp',
    '/auth/refresh',
  ]

  if (
    result.response.status === 401 &&
    accessToken &&
    !excludedPaths.includes(path)
  ) {
    await refreshSession()
    result = await sendRequest(path, options)
  }

  const error = getRequestError(result.response, result.payload)
  if (error) throw error
  if (result.payload.accessToken && result.payload.csrfToken) {
    setAuthSession(result.payload)
  }
  return result.payload
}

async function performSessionRefresh() {
  if (!csrfToken) {
    const csrfResult = await sendRequest(
      '/auth/csrf-token',
      { method: 'GET' },
      null
    )
    const csrfError = getRequestError(csrfResult.response, csrfResult.payload)
    if (csrfError) throw csrfError
    csrfToken = csrfResult.payload.csrfToken
  }

  const result = await sendRequest(
    '/auth/refresh',
    { method: 'POST', body: JSON.stringify({}) },
    null
  )
  const error = getRequestError(result.response, result.payload)
  if (error) {
    clearAuthToken()
    throw error
  }

  setAuthSession(result.payload)
  return result.payload
}

export function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = performSessionRefresh().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

export async function registerUser(credentials) {
  return request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}

export async function loginUser(credentials) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}

export async function verifyOtp({ challengeId, code }) {
  return request('/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ challengeId, code }),
  })
}

export async function logoutUser() {
  return request('/auth/logout', {
    method: 'POST',
    body: JSON.stringify({}),
  })
}

export async function fetchCurrentUser() {
  return request('/auth/me')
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
