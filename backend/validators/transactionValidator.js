export const EXPENSE_CATEGORIES = [
  'Food',
  'Transport',
  'Shopping',
  'Education',
  'Bills',
  'Entertainment',
  'Healthcare',
  'Other',
]

export const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Business', 'Gift', 'Other']

export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

/**
 * Validates and normalizes an incoming transaction payload.
 * Returns { errors, data } so route handlers stay clean and consistent.
 */
export function validateTransactionInput(body) {
  const errors = []

  const title = typeof body?.title === 'string' ? body.title.trim() : ''
  if (!title) {
    errors.push('Title is required.')
  }

  const amount = Number(body?.amount)
  if (!Number.isFinite(amount) || amount <= 0) {
    errors.push('Amount must be a number greater than 0.')
  }

  const type = body?.type
  if (type !== 'income' && type !== 'expense') {
    errors.push("Type must be either 'income' or 'expense'.")
  }

  const validCategories =
    type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
  const category = typeof body?.category === 'string' ? body.category.trim() : ''
  if (!category || (type && !validCategories.includes(category))) {
    errors.push(
      `Category must be one of: ${validCategories.join(', ')}.`
    )
  }

  const date = typeof body?.date === 'string' ? body.date.trim() : ''
  if (!DATE_PATTERN.test(date)) {
    errors.push('Date is required in YYYY-MM-DD format.')
  }

  const description =
    typeof body?.description === 'string' ? body.description.trim() : ''

  return {
    errors,
    data: {
      title,
      amount: Math.round(amount * 100) / 100,
      type,
      category,
      description,
      date,
    },
  }
}
