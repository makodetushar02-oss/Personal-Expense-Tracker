const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
const TOKEN_STORAGE_KEY = 'expense_tracker_token'

export function getAuthToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY)
}

export function setAuthToken(token) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token)
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY)
}

function normalizeTransaction(tx) {
  return {
    ...tx,
    id: tx._id || tx.id,
  }
}

async function request(path, options = {}) {
  const token = getAuthToken()
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  })

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    const details = Array.isArray(payload.errors)
      ? payload.errors.join(' ')
      : payload.message
    throw new Error(details || `Request failed (${response.status})`)
  }

  return payload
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
