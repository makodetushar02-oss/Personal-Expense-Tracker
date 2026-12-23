import { refreshSession, request } from './api'

export async function registerUser(credentials) {
  return request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}

export async function loginUser(credentials) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}

export async function verifyOtp({ challengeId, code }) {
  return request('/auth/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ challengeId, code }),
  })
}

export async function logoutUser() {
  return request('/auth/logout', {
    method: 'POST',
    body: JSON.stringify({}),
  })
}

export async function logoutAllDevices() {
  return request('/auth/logout-all', {
    method: 'POST',
    body: JSON.stringify({}),
  })
}

export async function fetchCurrentUser() {
  return request('/auth/me')
}

export async function forgotPassword(email) {
  return request('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  })
}

export async function resetPassword({ token, newPassword }) {
  return request('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, newPassword }),
  })
}

export async function changePassword({ currentPassword, newPassword }) {
  return request('/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  })
}

export { refreshSession }
