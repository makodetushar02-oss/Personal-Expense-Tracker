import express from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import {
  createRecurring,
  deleteRecurringById,
  findRecurringByUser,
  processDueRecurring,
  toggleRecurringActive,
} from '../models/RecurringTransaction.js'
import { isValidUuid } from '../validators/idValidator.js'
import { validateRecurringInput } from '../validators/recurringValidator.js'
import { getAppDateString } from '../utils/dateUtils.js'

const router = express.Router()

router.use(requireAuth)

router.get('/', async (req, res, next) => {
  try {
    const rules = await findRecurringByUser(req.userId)
    res.status(200).json({ data: rules })
  } catch (err) {
    next(err)
  }
})

router.post('/', async (req, res, next) => {
  try {
    const { errors, data } = validateRecurringInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ message: 'Validation failed.', errors })
    }

    const created = await createRecurring({
      ...data,
      userId: req.userId,
    })
    res.status(201).json({ data: created })
  } catch (err) {
    next(err)
  }
})

router.post('/process', async (req, res, next) => {
  try {
    const asOfDate = getAppDateString()
    const result = await processDueRecurring(req.userId, asOfDate)
    res.status(200).json({ data: result })
  } catch (err) {
    next(err)
  }
})

router.patch('/:id/toggle', async (req, res, next) => {
  try {
    if (!isValidUuid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid recurring rule ID.' })
    }

    const isActive = req.body?.isActive
    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ message: 'isActive must be true or false.' })
    }
    const updated = await toggleRecurringActive(req.params.id, req.userId, isActive)
    if (!updated) {
      return res.status(404).json({ message: 'Recurring rule not found.' })
    }

    res.status(200).json({ data: updated })
  } catch (err) {
    next(err)
  }
})

router.delete('/:id', async (req, res, next) => {
  try {
    if (!isValidUuid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid recurring rule ID.' })
    }

    const removed = await deleteRecurringById(req.params.id, req.userId)
    if (!removed) {
      return res.status(404).json({ message: 'Recurring rule not found.' })
    }

    res.status(200).json({ message: 'Recurring rule deleted.', data: removed })
  } catch (err) {
    next(err)
  }
})

export default router
