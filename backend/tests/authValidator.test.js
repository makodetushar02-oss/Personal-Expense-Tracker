import assert from 'node:assert/strict'
import test from 'node:test'
import {
  validateLoginInput,
  validateRegisterInput,
} from '../validators/auth.validator.js'

test('registration requires a valid email and strong bcrypt-compatible password', () => {
  const valid = validateRegisterInput({
    name: 'Taylor',
    email: '  TAYLOR@example.com ',
    password: 'a-secure-password',
  })

  assert.deepEqual(valid.errors, [])
  assert.equal(valid.data.email, 'taylor@example.com')

  const shortPassword = validateRegisterInput({
    name: 'Taylor',
    email: 'taylor@example.com',
    password: 'short',
  })
  assert.ok(shortPassword.errors.some((error) => error.includes('8 characters')))

  const longUtf8Password = validateRegisterInput({
    name: 'Taylor',
    email: 'taylor@example.com',
    password: '😀'.repeat(19),
  })
  assert.ok(longUtf8Password.errors.some((error) => error.includes('72-byte')))
})

test('login validation preserves compatibility with existing short passwords', () => {
  const result = validateLoginInput({
    email: 'taylor@example.com',
    password: 'legacy',
  })

  assert.deepEqual(result.errors, [])
})
