import express from 'express'
import {
  createTransaction,
  deleteTransaction,
  getAllTransactions,
  getTransactionById,
  updateTransaction,
} from '../data/transactionStore.js'
import { validateTransactionInput } from '../validators/transactionValidator.js'

const router = express.Router()

router.get('/', (_req, res) => {
  res.status(200).json({ data: getAllTransactions() })
})

router.get('/:id', (req, res) => {
  const transaction = getTransactionById(req.params.id)
  if (!transaction) {
    return res.status(404).json({ message: 'Transaction not found.' })
  }
  res.status(200).json({ data: transaction })
})

router.post('/', (req, res) => {
  const { errors, data } = validateTransactionInput(req.body)
  if (errors.length > 0) {
    return res.status(400).json({ message: 'Validation failed.', errors })
  }

  const created = createTransaction(data)
  res.status(201).json({ data: created })
})

router.put('/:id', (req, res) => {
  const { errors, data } = validateTransactionInput(req.body)
  if (errors.length > 0) {
    return res.status(400).json({ message: 'Validation failed.', errors })
  }

  const updated = updateTransaction(req.params.id, data)
  if (!updated) {
    return res.status(404).json({ message: 'Transaction not found.' })
  }

  res.status(200).json({ data: updated })
})

router.delete('/:id', (req, res) => {
  const removed = deleteTransaction(req.params.id)
  if (!removed) {
    return res.status(404).json({ message: 'Transaction not found.' })
  }

  res.status(200).json({ message: 'Transaction deleted.', data: removed })
})

export default router
