import { SECURITY_CONFIG } from '../config/security.js'
import { findUserById } from '../models/User.js'
import {
  changeAccountPassword,
  createAuthenticatedSession,
  formatSafeUser,
  loginAccount,
  logoutAllSessions,
  logoutSingleSession,
  refreshAccountSession,
  registerAccount,
  requestPasswordReset,
  resetAccountPassword,
} from '../services/auth.service.js'
import {
  clearCsrfCookie,
  clearRefreshTokenCookie,
  setCsrfCookie,
  setRefreshTokenCookie,
} from '../utils/cookies.js'
import { generateOpaqueToken } from '../utils/crypto.js'
import {
  isOtpEmailConfigured,
  sendPasswordResetEmail,
} from '../services/emailService.js'
import {
  validateChangePasswordInput,
  validateForgotPasswordInput,
  validateLoginInput,
  validateRegisterInput,
  validateResetPasswordInput,
} from '../validators/auth.validator.js'

function issueCsrfToken(req, res) {
  const existing = req.cookies?.[SECURITY_CONFIG.csrf.cookieName]
  const csrfToken =
    typeof existing === 'string' && existing.length >= 24
      ? existing
      : generateOpaqueToken(32)
  setCsrfCookie(res, csrfToken)
  return csrfToken
}

export function getCsrfToken(req, res) {
  const csrfToken = issueCsrfToken(req, res)
  res.status(200).json({ csrfToken })
}

export async function completeOtpAuthentication(req, res, user, statusCode = 200) {
  const { accessToken, refreshToken, user: safeUser } =
    await createAuthenticatedSession(user)
  setRefreshTokenCookie(res, refreshToken)
  const csrfToken = issueCsrfToken(req, res)

  return res.status(statusCode).json({ accessToken, csrfToken, user: safeUser })
}

export async function register(req, res, next) {
  try {
    const { errors, data } = validateRegisterInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ message: errors[0], errors })
    }

    const { accessToken, refreshToken, user } = await registerAccount(data)
    setRefreshTokenCookie(res, refreshToken)
    const csrfToken = issueCsrfToken(req, res)

    res.status(201).json({ accessToken, csrfToken, user })
  } catch (err) {
    next(err)
  }
}

export async function login(req, res, next) {
  try {
    const { errors, data } = validateLoginInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ message: 'Valid email and password are required.', errors })
    }

    const { accessToken, refreshToken, user } = await loginAccount(data)
    setRefreshTokenCookie(res, refreshToken)
    const csrfToken = issueCsrfToken(req, res)

    res.status(200).json({ accessToken, csrfToken, user })
  } catch (err) {
    next(err)
  }
}

export async function refresh(req, res, next) {
  try {
    const rawRefreshToken = req.cookies?.[SECURITY_CONFIG.refreshToken.cookieName]
    const { accessToken, refreshToken, user } =
      await refreshAccountSession(rawRefreshToken)

    setRefreshTokenCookie(res, refreshToken)
    const csrfToken = issueCsrfToken(req, res)

    res.status(200).json({ accessToken, csrfToken, user })
  } catch (err) {
    // Keep the cookie on temporary server errors so the user stays signed in.
    if (err.statusCode === 401) clearRefreshTokenCookie(res)
    next(err)
  }
}

export async function logout(req, res, next) {
  try {
    const rawRefreshToken = req.cookies?.[SECURITY_CONFIG.refreshToken.cookieName]
    await logoutSingleSession({
      rawRefreshToken,
      sessionId: req.sessionId || null,
    })

    clearRefreshTokenCookie(res)
    clearCsrfCookie(res)
    res.status(200).json({ message: 'Logged out successfully.' })
  } catch (err) {
    next(err)
  }
}

export async function logoutAll(req, res, next) {
  try {
    const revokedCount = await logoutAllSessions(req.userId)
    clearRefreshTokenCookie(res)
    clearCsrfCookie(res)
    res.status(200).json({
      message: 'All sessions have been revoked.',
      revokedCount,
    })
  } catch (err) {
    next(err)
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await findUserById(req.userId)
    if (!user) {
      return res.status(404).json({ message: 'User not found.' })
    }
    res.status(200).json({ user: formatSafeUser(user) })
  } catch (err) {
    next(err)
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const { errors, data } = validateForgotPasswordInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ message: errors[0], errors })
    }

    // Checked before the account lookup so the answer is the same for any email.
    if (!isOtpEmailConfigured()) {
      return res.status(503).json({
        message: 'Password reset email is not set up on this server.',
      })
    }

    const reset = await requestPasswordReset(data.email)
    if (reset.issued) {
      try {
        await sendPasswordResetEmail(data.email, reset.rawResetToken)
      } catch (error) {
        // Still answer generically: a different reply would reveal the account.
        console.error('Failed to send password reset email:', error.message)
      }
    }
    res.status(200).json({
      message:
        'If an account exists for that email, password reset instructions have been generated.',
    })
  } catch (err) {
    next(err)
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { errors, data } = validateResetPasswordInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ message: errors[0], errors })
    }

    await resetAccountPassword(data)
    clearRefreshTokenCookie(res)
    clearCsrfCookie(res)
    res.status(200).json({
      message: 'Password reset successful. Please sign in with your new password.',
    })
  } catch (err) {
    next(err)
  }
}

export async function changePassword(req, res, next) {
  try {
    const { errors, data } = validateChangePasswordInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ message: errors[0], errors })
    }

    const { accessToken, refreshToken, user } = await changeAccountPassword({
      userId: req.userId,
      ...data,
    })
    setRefreshTokenCookie(res, refreshToken)
    const csrfToken = issueCsrfToken(req, res)

    res.status(200).json({
      message: 'Password updated successfully.',
      accessToken,
      csrfToken,
      user,
    })
  } catch (err) {
    next(err)
  }
}
