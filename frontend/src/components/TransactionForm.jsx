import { useState } from 'react'
import { PlusCircle, Save, X } from 'lucide-react'
import { getCategoriesByType } from '../data/categories'

function getTodayDateString() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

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
    editingTransaction?.date || getTodayDateString()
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
    if (!date) {
      setError('Please select a date.')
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
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            {isEditing ? 'Edit Transaction' : 'Add Transaction'}
          </h3>
          <p className="text-xs text-slate-500">
            {isEditing
              ? 'Update the selected transaction details below'
              : 'Record a new income or expense in INR (₹)'}
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 p-1" role="group">
          {['expense', 'income'].map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => handleTypeChange(option)}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium capitalize transition-colors ${
                type === option
                  ? option === 'income'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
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
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="tx-title"
            className="block text-sm font-medium text-slate-700"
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
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div>
          <label
            htmlFor="tx-amount"
            className="block text-sm font-medium text-slate-700"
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
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div>
          <label
            htmlFor="tx-category"
            className="block text-sm font-medium text-slate-700"
          >
            Category
          </label>
          <select
            id="tx-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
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
            htmlFor="tx-date"
            className="block text-sm font-medium text-slate-700"
          >
            Date
          </label>
          <input
            id="tx-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="tx-description"
          className="block text-sm font-medium text-slate-700"
        >
          Description <span className="text-slate-400 font-normal">(optional)</span>
        </label>
        <input
          id="tx-description"
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add a short note..."
          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        {isEditing && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <X className="h-4 w-4" />
            <span>Cancel</span>
          </button>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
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
