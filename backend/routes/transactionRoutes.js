import express from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import {
  createTransaction,
  deleteTransactionById,
  findTransactionById,
  findTransactionsByUser,
  updateTransactionById,
} from '../models/Transaction.js'
import { buildTransactionSummary } from '../utils/analytics.js'
import { isValidUuid } from '../validators/idValidator.js'
import { validateTransactionInput } from '../validators/transactionValidator.js'

const router = express.Router()

// All transaction routes require a valid JWT and scope data to req.userId
router.use(requireAuth)

router.get('/', async (req, res, next) => {
  try {
    const transactions = await findTransactionsByUser(req.userId)
    res.status(200).json({ data: transactions })
  } catch (err) {
    next(err)
  }
})

// Must be declared before '/:id' so 'summary' is not treated as an ID
router.get('/summary', async (req, res, next) => {
  try {
    const transactions = await findTransactionsByUser(req.userId)
    const summary = buildTransactionSummary(transactions)
    res.status(200).json({ data: summary })
  } catch (err) {
    next(err)
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    if (!isValidUuid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid transaction ID.' })
    }

    const transaction = await findTransactionById(req.params.id, req.userId)
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found.' })
    }

    res.status(200).json({ data: transaction })
  } catch (err) {
    next(err)
  }
})

router.post('/', async (req, res, next) => {
  try {
    const { errors, data } = validateTransactionInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ message: 'Validation failed.', errors })
    }

    const created = await createTransaction({
      ...data,
      userId: req.userId,
    })
    res.status(201).json({ data: created })
  } catch (err) {
    next(err)
  }
})

router.put('/:id', async (req, res, next) => {
  try {
    if (!isValidUuid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid transaction ID.' })
    }

    const { errors, data } = validateTransactionInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ message: 'Validation failed.', errors })
    }

    const updated = await updateTransactionById(
      req.params.id,
      req.userId,
      data
    )

    if (!updated) {
      return res.status(404).json({ message: 'Transaction not found.' })
    }

    res.status(200).json({ data: updated })
  } catch (err) {
    next(err)
  }
})

router.delete('/:id', async (req, res, next) => {
  try {
    if (!isValidUuid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid transaction ID.' })
    }

    const removed = await deleteTransactionById(req.params.id, req.userId)
    if (!removed) {
      return res.status(404).json({ message: 'Transaction not found.' })
    }

    res.status(200).json({ message: 'Transaction deleted.', data: removed })
  } catch (err) {
    next(err)
  }
})

export default router
