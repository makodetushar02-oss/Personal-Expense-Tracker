export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

/**
 * Returns true if the given year is a Gregorian leap year.
 */
export function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

/**
 * Returns the number of days in a 1-indexed month (1-12) for a given year.
 */
export function getDaysInMonth(year, month) {
  const daysPerMonth = [
    31,
    isLeapYear(year) ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ]
  return daysPerMonth[month - 1] || 0
}

/**
 * Validates that a string is in YYYY-MM-DD format and represents a real calendar date.
 */
export function isValidCalendarDate(dateStr) {
  if (typeof dateStr !== 'string' || !DATE_PATTERN.test(dateStr)) {
    return false
  }
  const [year, month, day] = dateStr.split('-').map(Number)
  if (month < 1 || month > 12) return false
  const maxDay = getDaysInMonth(year, month)
  return day >= 1 && day <= maxDay
}

/**
 * Formats a Date object as a local YYYY-MM-DD string (never UTC-shifted).
 */
export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Formats a Date object as a local YYYY-MM string.
 */
export function getLocalMonthString(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

/**
 * Returns the Monday YYYY-MM-DD date of the week containing the given YYYY-MM-DD date.
 */
export function getWeekStartDate(dateStr) {
  const [year, month, day] = dateStr.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  const dayOfWeek = date.getUTCDay() || 7
  date.setUTCDate(date.getUTCDate() - dayOfWeek + 1)
  const y = date.getUTCFullYear()
  const m = String(date.getUTCMonth() + 1).padStart(2, '0')
  const d = String(date.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
