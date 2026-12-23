import { createHmac, randomInt, timingSafeEqual } from 'node:crypto'

export function generateOtp() {
  return randomInt(0, 1_000_000).toString().padStart(6, '0')
}

export function hashOtp(challengeId, code, secret) {
  return createHmac('sha256', secret)
    .update(`${challengeId}:${code}`)
    .digest('hex')
}

export function isOtpMatch(challengeId, code, storedHash, secret) {
  if (!/^\d{6}$/.test(code) || !/^[a-f0-9]{64}$/i.test(storedHash)) {
    return false
  }

  const expected = Buffer.from(storedHash, 'hex')
  const actual = Buffer.from(hashOtp(challengeId, code, secret), 'hex')
  return timingSafeEqual(expected, actual)
}
