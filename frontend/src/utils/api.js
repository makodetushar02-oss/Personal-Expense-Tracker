const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

function normalizeTransaction(tx) {
  return {
    ...tx,
    id: tx._id || tx.id,
  }
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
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
