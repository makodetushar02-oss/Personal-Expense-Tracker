import assert from 'node:assert/strict'
import test from 'node:test'
import { generateOtp, hashOtp, isOtpMatch } from '../utils/otp.js'

const secret = 'a-test-secret-that-is-long-enough-for-hmac'

test('generateOtp creates six-digit codes', () => {
  for (let i = 0; i < 100; i += 1) {
    assert.match(generateOtp(), /^\d{6}$/)
  }
})

test('OTP hashes are bound to their challenge and compared safely', () => {
  const challengeId = 'c5b60869-c8de-4ba2-8b64-7a2ca85f858a'
  const code = '004219'
  const hash = hashOtp(challengeId, code, secret)

  assert.equal(isOtpMatch(challengeId, code, hash, secret), true)
  assert.equal(isOtpMatch(challengeId, '004218', hash, secret), false)
  assert.equal(
    isOtpMatch('3bbdf77d-9585-4db4-bf12-d0ded98928e4', code, hash, secret),
    false
  )
  assert.equal(isOtpMatch(challengeId, '4219', hash, secret), false)
})
