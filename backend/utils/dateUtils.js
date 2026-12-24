export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
export const MONTH_PATTERN = /^\d{4}-\d{2}$/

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
 * Validates that a string is in YYYY-MM format with a valid month (01-12).
 */
export function isValidYearMonth(monthStr) {
  if (typeof monthStr !== 'string' || !MONTH_PATTERN.test(monthStr)) {
    return false
  }
  const [year, month] = monthStr.split('-').map(Number)
  return year >= 1900 && year <= 9999 && month >= 1 && month <= 12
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
 * Today's date (YYYY-MM-DD) in the app's timezone. Hosted servers usually run
 * in UTC, which is still "yesterday" in India until 05:30.
 */
export function getAppDateString(date = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: process.env.APP_TIMEZONE || 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date)
}

function formatParts(year, month, day) {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

/**
 * Advances a validated YYYY-MM-DD date string by one recurring frequency period.
 * Clamps month-end dates (e.g. Jan 31 -> Feb 28/29, Feb 29 -> Feb 28) instead of overflowing.
 */
export function advanceDateByFrequency(dateStr, frequency, anchorDay) {
  if (!isValidCalendarDate(dateStr)) {
    throw new Error(`Invalid calendar date: ${dateStr}`)
  }

  const [year, month, day] = dateStr.split('-').map(Number)

  if (frequency === 'daily' || frequency === 'weekly') {
    const stepDays = frequency === 'daily' ? 1 : 7
    const date = new Date(Date.UTC(year, month - 1, day + stepDays))
    return formatParts(
      date.getUTCFullYear(),
      date.getUTCMonth() + 1,
      date.getUTCDate()
    )
  }

  if (frequency === 'monthly') {
    const totalMonths = year * 12 + (month - 1) + 1
    const targetYear = Math.floor(totalMonths / 12)
    const targetMonth = (totalMonths % 12) + 1
    const clampedDay = Math.min(anchorDay || day, getDaysInMonth(targetYear, targetMonth))
    return formatParts(targetYear, targetMonth, clampedDay)
  }

  if (frequency === 'yearly') {
    const targetYear = year + 1
    const clampedDay = Math.min(anchorDay || day, getDaysInMonth(targetYear, month))
    return formatParts(targetYear, month, clampedDay)
  }

  throw new Error(`Unsupported recurring frequency: ${frequency}`)
}
