const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * Checks whether a value is a valid UUID string.
 */
export function isValidUuid(value) {
  return typeof value === 'string' && UUID_PATTERN.test(value.trim())
}
