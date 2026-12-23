const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

/**
 * Formats a numeric INR amount using Indian numbering (e.g. ₹1,25,000).
 */
export function formatINR(amount) {
  const numericAmount = Number(amount) || 0
  return inrFormatter.format(numericAmount)
}
