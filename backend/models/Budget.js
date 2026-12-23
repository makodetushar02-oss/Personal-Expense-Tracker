import mongoose from 'mongoose'
import { EXPENSE_CATEGORIES } from '../validators/transactionValidator.js'

const BUDGET_CATEGORIES = ['Overall', ...EXPENSE_CATEGORIES]

const budgetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    month: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}$/,
    },
    category: {
      type: String,
      required: true,
      enum: BUDGET_CATEGORIES,
    },
    limit: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  {
    timestamps: true,
  }
)

budgetSchema.index({ userId: 1, month: 1, category: 1 }, { unique: true })

const Budget = mongoose.model('Budget', budgetSchema)

export { BUDGET_CATEGORIES }
export default Budget
