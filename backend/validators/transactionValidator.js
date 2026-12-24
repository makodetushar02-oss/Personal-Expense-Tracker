import { DATE_PATTERN, isValidCalendarDate } from '../utils/dateUtils.js'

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

export { DATE_PATTERN }

// Largest value a NUMERIC(12, 2) column can hold.
export const MAX_AMOUNT = 9999999999.99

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
  if (!Number.isFinite(amount) || amount < 0.01 || amount > MAX_AMOUNT) {
    errors.push(`Amount must be between 0.01 and ${MAX_AMOUNT}.`)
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
  if (!isValidCalendarDate(date)) {
    errors.push('Date must be a valid calendar date in YYYY-MM-DD format.')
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
