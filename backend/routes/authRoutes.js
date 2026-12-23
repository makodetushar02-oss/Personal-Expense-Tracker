import bcrypt from 'bcryptjs'
import express from 'express'
import jwt from 'jsonwebtoken'
import { requireAuth } from '../middleware/authMiddleware.js'
import User from '../models/User.js'

const router = express.Router()

function signToken(userId) {
  const secret = process.env.JWT_SECRET
  if (!secret) {
    throw new Error('JWT_SECRET is not configured on the server.')
  }
  return jwt.sign({ userId }, secret, { expiresIn: '7d' })
}

function formatUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
  }
}

router.post('/register', async (req, res, next) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : ''
    const email =
      typeof req.body?.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : ''
    const password =
      typeof req.body?.password === 'string' ? req.body.password : ''

    if (!name || !email || password.length < 6) {
      return res.status(400).json({
        message:
          'Name, valid email, and a password of at least 6 characters are required.',
      })
    }

    const existing = await User.findOne({ email })
    if (existing) {
      return res.status(409).json({ message: 'Email is already registered.' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    })

    const token = signToken(user._id.toString())
    res.status(201).json({ token, user: formatUser(user) })
  } catch (err) {
    next(err)
  }
})

router.post('/login', async (req, res, next) => {
  try {
    const email =
      typeof req.body?.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : ''
    const password =
      typeof req.body?.password === 'string' ? req.body.password : ''

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: 'Email and password are required.' })
    }

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    const token = signToken(user._id.toString())
    res.status(200).json({ token, user: formatUser(user) })
  } catch (err) {
    next(err)
  }
})

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select('-password')
    if (!user) {
      return res.status(404).json({ message: 'User not found.' })
    }
    res.status(200).json({ user: formatUser(user) })
  } catch (err) {
    next(err)
  }
})

export default router
