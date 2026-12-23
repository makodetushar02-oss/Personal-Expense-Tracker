import 'dotenv/config'

const isProduction = process.env.NODE_ENV === 'production'
const bcryptRounds = Number(process.env.BCRYPT_ROUNDS || 12)

if (!Number.isInteger(bcryptRounds) || bcryptRounds < 10 || bcryptRounds > 15) {
  throw new Error('BCRYPT_ROUNDS must be an integer between 10 and 15.')
}

export const SECURITY_CONFIG = {
  isProduction,
  jwt: {
    issuer: process.env.JWT_ISSUER || 'personal-expense-tracker',
    audience: process.env.JWT_AUDIENCE || 'personal-expense-tracker-web',
    algorithm: 'HS256',
    accessTokenTtl: process.env.JWT_ACCESS_TTL || '10m',
    accessTokenTtlSeconds: 10 * 60,
  },
  refreshToken: {
    cookieName: 'pet_refresh_token',
    cookiePath: '/api/auth',
    ttlDays: 7,
    ttlMs: 7 * 24 * 60 * 60 * 1000,
  },
  csrf: {
    cookieName: 'pet_csrf_token',
    headerName: 'x-csrf-token',
    cookiePath: '/api/auth',
  },
  password: {
    minLength: 8,
    maxLength: 128,
    bcryptRounds,
  },
  passwordReset: {
    ttlMinutes: 15,
    ttlMs: 15 * 60 * 1000,
  },
}

/**
 * Returns the strict CORS / Origin allowlist parsed from CLIENT_ORIGIN.
 */
export function getAllowedOrigins() {
  const raw = process.env.CLIENT_ORIGIN || 'http://localhost:5173'
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
}
