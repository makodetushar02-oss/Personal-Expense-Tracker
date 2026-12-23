import { SECURITY_CONFIG } from '../config/security.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validatePassword(password, label = 'Password') {
  const errors = []
  if (typeof password !== 'string' || password.length < SECURITY_CONFIG.password.minLength) {
    errors.push(
      `${label} must be at least ${SECURITY_CONFIG.password.minLength} characters.`
    )
  } else if (password.length > SECURITY_CONFIG.password.maxLength) {
    errors.push(
      `${label} must not exceed ${SECURITY_CONFIG.password.maxLength} characters.`
    )
  } else if (Buffer.byteLength(password, 'utf8') > 72) {
    errors.push(`${label} must not exceed bcrypt's 72-byte input limit.`)
  }
  return errors
}

export function validateRegisterInput(body) {
  const errors = []
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  const email =
    typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body?.password === 'string' ? body.password : ''

  if (!name || name.length < 2 || name.length > 100) {
    errors.push('Name must be between 2 and 100 characters.')
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 254) {
    errors.push('A valid email address is required.')
  }
  errors.push(...validatePassword(password))

  return { errors, data: { name, email, password } }
}

export function validateLoginInput(body) {
  const errors = []
  const email =
    typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = typeof body?.password === 'string' ? body.password : ''

  if (!EMAIL_PATTERN.test(email)) {
    errors.push('Valid email is required.')
  }
  if (!password) {
    errors.push('Password is required.')
  }

  return { errors, data: { email, password } }
}

export function validateForgotPasswordInput(body) {
  const errors = []
  const email =
    typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''

  if (!EMAIL_PATTERN.test(email)) {
    errors.push('A valid email address is required.')
  }

  return { errors, data: { email } }
}

export function validateResetPasswordInput(body) {
  const errors = []
  const token = typeof body?.token === 'string' ? body.token.trim() : ''
  const newPassword =
    typeof body?.newPassword === 'string' ? body.newPassword : ''

  if (!token || token.length < 20) {
    errors.push('A valid reset token is required.')
  }
  errors.push(...validatePassword(newPassword, 'New password'))

  return { errors, data: { token, newPassword } }
}

export function validateChangePasswordInput(body) {
  const errors = []
  const currentPassword =
    typeof body?.currentPassword === 'string' ? body.currentPassword : ''
  const newPassword =
    typeof body?.newPassword === 'string' ? body.newPassword : ''

  if (!currentPassword) {
    errors.push('Current password is required.')
  }
  errors.push(...validatePassword(newPassword, 'New password'))
  if (currentPassword && newPassword && currentPassword === newPassword) {
    errors.push('New password must differ from current password.')
  }

  return { errors, data: { currentPassword, newPassword } }
}
