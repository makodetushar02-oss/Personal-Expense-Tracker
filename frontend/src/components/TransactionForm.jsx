import { useState } from 'react'
import { PlusCircle, Save, X } from 'lucide-react'
import { getCategoriesByType } from '../data/categories'
import { getLocalDateString, isValidCalendarDate } from '../utils/dateUtils'

/**
 * Controlled form for adding a new transaction or editing an existing one.
 * Pass `editingTransaction` (and a matching `key` on the component) to switch to edit mode.
 */
function TransactionForm({
  onAddTransaction,
  editingTransaction = null,
  onUpdateTransaction,
  onCancelEdit,
}) {
  const isEditing = Boolean(editingTransaction)

  const [type, setType] = useState(editingTransaction?.type || 'expense')
  const [title, setTitle] = useState(editingTransaction?.title || '')
  const [amount, setAmount] = useState(
    editingTransaction ? String(editingTransaction.amount) : ''
  )
  const [category, setCategory] = useState(
    editingTransaction?.category || getCategoriesByType('expense')[0]
  )
  const [date, setDate] = useState(
    editingTransaction?.date || getLocalDateString()
  )
  const [description, setDescription] = useState(
    editingTransaction?.description || ''
  )
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const categories = getCategoriesByType(type)

  function handleTypeChange(nextType) {
    setType(nextType)
    setCategory(getCategoriesByType(nextType)[0])
    setError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const trimmedTitle = title.trim()
    const numericAmount = Number(amount)

    if (!trimmedTitle) {
      setError('Please enter a transaction title.')
      return
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid amount greater than 0.')
      return
    }
    if (!isValidCalendarDate(date)) {
      setError('Please select a valid calendar date.')
      return
    }

    const payload = {
      ...(editingTransaction?.id ? { id: editingTransaction.id } : {}),
      title: trimmedTitle,
      amount: Math.round(numericAmount * 100) / 100,
      type,
      category,
      description: description.trim(),
      date,
    }

    try {
      setIsSubmitting(true)
      setError('')
      if (isEditing) {
        await onUpdateTransaction(payload)
      } else {
        await onAddTransaction(payload)
        setTitle('')
        setAmount('')
        setDescription('')
      }
    } catch (err) {
      setError(err.message || 'Failed to save transaction.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="fintech-card rounded-[24px] border p-6 space-y-4"
    >
      <div className="space-y-3">
        <div>
          <h3 className="text-lg font-bold tracking-tight text-[#101A45] dark:text-white">
            {isEditing ? 'Edit Entry' : 'Quick Entry'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isEditing
              ? 'Update the selected transaction details'
              : 'Add an income or expense in INR (₹)'}
          </p>
        </div>

        <div
          className="grid grid-cols-2 rounded-full border border-slate-200/80 bg-slate-100/80 p-1 dark:border-white/10 dark:bg-slate-900/70"
          role="group"
        >
          {['expense', 'income'].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => handleTypeChange(option)}
              className={`rounded-full py-1.5 text-xs font-semibold capitalize transition-all ${
                type === option
                  ? option === 'income'
                    ? 'bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white shadow-xs'
                    : 'bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#101A45] dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      <div className="space-y-3.5">
        <div>
          <label
            htmlFor="tx-title"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
          >
            Title
          </label>
          <input
            id="tx-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              type === 'income' ? 'e.g. Monthly Salary' : 'e.g. Grocery Shopping'
            }
            className="fintech-input mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm placeholder:text-slate-400"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tx-amount"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
            >
              Amount (₹)
            </label>
            <input
              id="tx-amount"
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="fintech-input mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm placeholder:text-slate-400"
            />
          </div>

          <div>
            <label
              htmlFor="tx-date"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
            >
              Date
            </label>
            <input
              id="tx-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="fintech-input mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="tx-category"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
          >
            Category
          </label>
          <select
            id="tx-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="fintech-input mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="tx-description"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
          >
            Note <span className="font-normal lowercase text-slate-400">(optional)</span>
          </label>
          <input
            id="tx-description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add a short note..."
            className="fintech-input mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm placeholder:text-slate-400"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        {isEditing && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-white/12 dark:bg-white/5 dark:text-slate-300"
          >
            <X className="h-3.5 w-3.5" />
            <span>Cancel</span>
          </button>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="hero-cta-btn inline-flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {isEditing ? (
            <Save className="h-4 w-4" />
          ) : (
            <PlusCircle className="h-4 w-4" />
          )}
          <span>{isEditing ? 'Update Transaction' : 'Save Transaction'}</span>
        </button>
      </div>
    </form>
  )
}

export default TransactionForm
