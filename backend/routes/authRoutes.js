import { randomUUID } from 'node:crypto'
import bcrypt from 'bcryptjs'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import {
  changePassword,
  completeOtpAuthentication,
  forgotPassword,
  getCsrfToken,
  getMe,
  logout,
  logoutAll,
  refresh,
  resetPassword,
} from '../controllers/auth.controller.js'
import { SECURITY_CONFIG } from '../config/security.js'
import { requireAuth } from '../middleware/authenticate.js'
import { verifyCsrf } from '../middleware/csrf.js'
import {
  completeOtpChallenge,
  createOtpChallenge,
  invalidateOtpChallenge,
} from '../models/AuthOtpChallenge.js'
import { createUser, findUserByEmail } from '../models/User.js'
import { isOtpEmailConfigured, sendOtpEmail } from '../services/emailService.js'
import { generateOtp, hashOtp } from '../utils/otp.js'
import { isValidUuid } from '../validators/idValidator.js'
import {
  validateLoginInput,
  validateRegisterInput,
} from '../validators/auth.validator.js'

const router = express.Router()

const authStrictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: {
    message: 'Too many authentication attempts. Please try again later.',
  },
})

const otpVerificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: {
    message: 'Too many verification attempts. Please try again later.',
  },
})

const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: {
    message: 'Too many refresh attempts. Please try again later.',
  },
})

function maskEmail(email) {
  const [local, domain] = email.split('@')
  return `${local[0]}${'*'.repeat(Math.max(1, local.length - 1))}@${domain}`
}

async function startOtpChallenge({
  email,
  purpose,
  userId = null,
  name = null,
  passwordHash = null,
}) {
  const otpSecret = process.env.OTP_SECRET
  if (!otpSecret || Buffer.byteLength(otpSecret) < 32) {
    throw new Error('OTP_SECRET must be configured with at least 32 characters.')
  }

  const challengeId = randomUUID()
  const code = generateOtp()
  const challenge = await createOtpChallenge({
    id: challengeId,
    email,
    purpose,
    userId,
    name,
    passwordHash,
    codeHash: hashOtp(challengeId, code, otpSecret),
  })

  if (!challenge) {
    return null
  }

  try {
    await sendOtpEmail(email, code)
  } catch (error) {
    await invalidateOtpChallenge(challenge.id)
    console.error('Failed to send authentication OTP email:', error)
    return { deliveryFailed: true }
  }

  return { challengeId: challenge.id, email: maskEmail(email) }
}

router.post('/register', authStrictLimiter, async (req, res, next) => {
  try {
    const { errors, data } = validateRegisterInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ message: errors[0], errors })
    }

    const existing = await findUserByEmail(data.email)
    if (existing) {
      return res.status(409).json({
        message: 'Unable to register with the provided details.',
      })
    }

    const passwordHash = await bcrypt.hash(
      data.password,
      SECURITY_CONFIG.password.bcryptRounds
    )

    if (!isOtpEmailConfigured() && process.env.NODE_ENV !== 'production') {
      const user = await createUser({
        name: data.name,
        email: data.email,
        password: passwordHash,
      })
      return completeOtpAuthentication(req, res, user, 201)
    }

    const challenge = await startOtpChallenge({
      email: data.email,
      purpose: 'register',
      name: data.name,
      passwordHash,
    })
    if (!challenge) {
      return res.status(429).json({
        message:
          'A verification code was sent recently. Please wait before requesting another.',
      })
    }
    if (challenge.deliveryFailed) {
      return res.status(503).json({
        message: 'Could not send the verification email. Please try again later.',
      })
    }

    return res.status(202).json({
      challengeId: challenge.challengeId,
      email: challenge.email,
      message: 'Enter the verification code sent to your email.',
    })
  } catch (error) {
    return next(error)
  }
})

router.post('/login', authStrictLimiter, async (req, res, next) => {
  try {
    const { errors, data } = validateLoginInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({
        message: 'Valid email and password are required.',
        errors,
      })
    }

    const user = await findUserByEmail(data.email)
    if (!user || !(await bcrypt.compare(data.password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    if (!isOtpEmailConfigured() && process.env.NODE_ENV !== 'production') {
      return completeOtpAuthentication(req, res, user)
    }

    const challenge = await startOtpChallenge({
      email: data.email,
      purpose: 'login',
      userId: user.id,
    })
    if (!challenge) {
      return res.status(429).json({
        message:
          'A verification code was sent recently. Please wait before requesting another.',
      })
    }
    if (challenge.deliveryFailed) {
      return res.status(503).json({
        message: 'Could not send the verification email. Please try again later.',
      })
    }

    return res.status(202).json({
      challengeId: challenge.challengeId,
      email: challenge.email,
      message: 'Enter the verification code sent to your email.',
    })
  } catch (error) {
    return next(error)
  }
})

router.post('/verify-otp', otpVerificationLimiter, async (req, res, next) => {
  try {
    const challengeId =
      typeof req.body?.challengeId === 'string' ? req.body.challengeId : ''
    const code = typeof req.body?.code === 'string' ? req.body.code : ''
    const otpSecret = process.env.OTP_SECRET

    if (!isValidUuid(challengeId) || !/^\d{6}$/.test(code)) {
      return res.status(400).json({
        message:
          'A valid challenge ID and six-digit verification code are required.',
      })
    }
    if (!otpSecret || Buffer.byteLength(otpSecret) < 32) {
      throw new Error('OTP_SECRET must be configured with at least 32 characters.')
    }

    const result = await completeOtpChallenge({
      challengeId,
      code,
      otpSecret,
    })
    if (result.status === 'registered') {
      return res.status(409).json({
        message: 'Unable to register with the provided details.',
      })
    }
    if (result.status !== 'complete') {
      return res.status(401).json({
        message: 'Invalid or expired verification code.',
      })
    }

    return await completeOtpAuthentication(req, res, result.user)
  } catch (error) {
    return next(error)
  }
})

router.get('/csrf', getCsrfToken)
router.get('/csrf-token', getCsrfToken)
router.post('/refresh', refreshLimiter, verifyCsrf, refresh)
router.post('/logout', requireAuth, verifyCsrf, logout)
router.post('/logout-all', requireAuth, verifyCsrf, logoutAll)
router.post('/change-password', authStrictLimiter, requireAuth, verifyCsrf, changePassword)
router.post('/forgot-password', authStrictLimiter, forgotPassword)
router.post('/reset-password', authStrictLimiter, resetPassword)
router.get('/me', requireAuth, getMe)

export default router
