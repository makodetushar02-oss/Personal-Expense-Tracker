import { isValidCalendarDate } from '../utils/dateUtils.js'
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  MAX_AMOUNT,
} from './transactionValidator.js'

export const RECURRING_FREQUENCIES = ['daily', 'weekly', 'monthly', 'yearly']

/**
 * Validates and normalizes a recurring transaction payload.
 */
export function validateRecurringInput(body) {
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
    errors.push(`Category must be one of: ${validCategories.join(', ')}.`)
  }

  const frequency =
    typeof body?.frequency === 'string' ? body.frequency.trim().toLowerCase() : ''
  if (!RECURRING_FREQUENCIES.includes(frequency)) {
    errors.push(
      `Frequency must be one of: ${RECURRING_FREQUENCIES.join(', ')}.`
    )
  }

  const nextRunDate =
    typeof body?.nextRunDate === 'string' ? body.nextRunDate.trim() : ''
  if (!isValidCalendarDate(nextRunDate)) {
    errors.push(
      'Next run date must be a valid calendar date in YYYY-MM-DD format.'
    )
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
      frequency,
      nextRunDate,
    },
  }
}
