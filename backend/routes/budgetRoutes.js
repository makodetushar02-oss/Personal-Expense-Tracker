import express from 'express'
import mongoose from 'mongoose'
import { requireAuth } from '../middleware/authMiddleware.js'
import Budget, { BUDGET_CATEGORIES } from '../models/Budget.js'

const router = express.Router()
const MONTH_PATTERN = /^\d{4}-\d{2}$/

function getCurrentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

router.use(requireAuth)

router.get('/', async (req, res, next) => {
  try {
    const month =
      typeof req.query.month === 'string' && MONTH_PATTERN.test(req.query.month)
        ? req.query.month
        : getCurrentMonth()

    const budgets = await Budget.find({ userId: req.userId, month }).sort({
      category: 1,
    })
    res.status(200).json({ data: budgets })
  } catch (err) {
    next(err)
  }
})

router.put('/', async (req, res, next) => {
  try {
    const month = typeof req.body?.month === 'string' ? req.body.month.trim() : ''
    const category =
      typeof req.body?.category === 'string' ? req.body.category.trim() : ''
    const limit = Number(req.body?.limit)

    if (!MONTH_PATTERN.test(month)) {
      return res
        .status(400)
        .json({ message: 'Month is required in YYYY-MM format.' })
    }
    if (!BUDGET_CATEGORIES.includes(category)) {
      return res.status(400).json({
        message: `Category must be one of: ${BUDGET_CATEGORIES.join(', ')}.`,
      })
    }
    if (!Number.isFinite(limit) || limit < 1) {
      return res
        .status(400)
        .json({ message: 'Budget limit must be at least 1 INR.' })
    }

    const budget = await Budget.findOneAndUpdate(
      { userId: req.userId, month, category },
      { limit: Math.round(limit * 100) / 100 },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    )

    res.status(200).json({ data: budget })
  } catch (err) {
    next(err)
  }
})

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid budget ID.' })
    }

    const removed = await Budget.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    })
    if (!removed) {
      return res.status(404).json({ message: 'Budget not found.' })
    }

    res.status(200).json({ message: 'Budget deleted.', data: removed })
  } catch (err) {
    next(err)
  }
})

export default router
