import express from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import {
  BUDGET_CATEGORIES,
  deleteBudgetById,
  findBudgetsByUserAndMonth,
  upsertBudget,
} from '../models/Budget.js'
import { MAX_AMOUNT } from '../validators/transactionValidator.js'
import { isValidUuid } from '../validators/idValidator.js'
import { getAppDateString, isValidYearMonth } from '../utils/dateUtils.js'

const router = express.Router()

router.use(requireAuth)

router.get('/', async (req, res, next) => {
  try {
    const month =
      typeof req.query.month === 'string' && isValidYearMonth(req.query.month)
        ? req.query.month
        : getAppDateString().slice(0, 7)

    const budgets = await findBudgetsByUserAndMonth(req.userId, month)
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

    if (!isValidYearMonth(month)) {
      return res
        .status(400)
        .json({ message: 'Month must be a valid calendar month in YYYY-MM format.' })
    }
    if (!BUDGET_CATEGORIES.includes(category)) {
      return res.status(400).json({
        message: `Category must be one of: ${BUDGET_CATEGORIES.join(', ')}.`,
      })
    }
    if (!Number.isFinite(limit) || limit < 1 || limit > MAX_AMOUNT) {
      return res.status(400).json({
        message: `Budget limit must be between 1 and ${MAX_AMOUNT} INR.`,
      })
    }

    const budget = await upsertBudget({
      userId: req.userId,
      month,
      category,
      limit: Math.round(limit * 100) / 100,
    })

    res.status(200).json({ data: budget })
  } catch (err) {
    next(err)
  }
})

router.delete('/:id', async (req, res, next) => {
  try {
    if (!isValidUuid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid budget ID.' })
    }

    const removed = await deleteBudgetById(req.params.id, req.userId)
    if (!removed) {
      return res.status(404).json({ message: 'Budget not found.' })
    }

    res.status(200).json({ message: 'Budget deleted.', data: removed })
  } catch (err) {
    next(err)
  }
})

export default router
