import { useState } from 'react'
import { Pause, Play, PlayCircle, Repeat, Trash2 } from 'lucide-react'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../data/categories'
import {
  createRecurringTransaction,
  deleteRecurringTransaction,
  processDueRecurringTransactions,
  toggleRecurringTransaction,
} from '../services/api'
import { formatINR } from '../utils/formatCurrency'
import { getLocalDateString } from '../utils/dateUtils'

const FREQUENCIES = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
]

/**
 * Recurring Transactions page for scheduling automated income and expenses
 * (e.g., salary, rent, subscriptions) and processing due entries.
 */
function Recurring({ rules, setRules, onTransactionsCreated }) {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [type, setType] = useState('expense')
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0])
  const [frequency, setFrequency] = useState('monthly')
  const [nextRunDate, setNextRunDate] = useState(() => getLocalDateString())
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  function handleTypeChange(nextType) {
    setType(nextType)
    const list = nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
    setCategory(list[0])
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const numericAmount = Number(amount)
    if (!title.trim()) {
      setError('Title is required.')
      return
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Amount must be greater than ₹0.')
      return
    }

    try {
      setIsSaving(true)
      setError('')
      setNotice('')
      const created = await createRecurringTransaction({
        title: title.trim(),
        amount: Math.round(numericAmount * 100) / 100,
        type,
        category,
        frequency,
        nextRunDate,
        description: description.trim(),
      })
      setRules((prev) => [created, ...prev])
      setTitle('')
      setAmount('')
      setDescription('')
      setNotice('Recurring rule scheduled.')
    } catch (err) {
      setError(err.message || 'Failed to save recurring rule.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleToggle(rule) {
    try {
      setError('')
      const updated = await toggleRecurringTransaction(rule.id, !rule.isActive)
      setRules((prev) => prev.map((r) => (r.id === updated.id ? updated : r)))
    } catch (err) {
      setError(err.message || 'Failed to update recurring rule.')
    }
  }

  async function handleDelete(id) {
    try {
      setError('')
      await deleteRecurringTransaction(id)
      setRules((prev) => prev.filter((r) => r.id !== id))
    } catch (err) {
      setError(err.message || 'Failed to delete recurring rule.')
    }
  }

  async function handleProcessDue() {
    try {
      setIsProcessing(true)
      setError('')
      setNotice('')
      const { createdTransactions, updatedRules } =
        await processDueRecurringTransactions()

      if (updatedRules.length > 0) {
        const updatedMap = new Map(updatedRules.map((r) => [r.id, r]))
        setRules((prev) => prev.map((r) => updatedMap.get(r.id) || r))
      }
      if (createdTransactions.length > 0 && onTransactionsCreated) {
        onTransactionsCreated(createdTransactions)
      }

      setNotice(
        createdTransactions.length > 0
          ? `Recorded ${createdTransactions.length} due transaction(s).`
          : 'No recurring transactions are due today.'
      )
    } catch (err) {
      setError(err.message || 'Failed to process due recurring transactions.')
    } finally {
      setIsProcessing(false)
    }
  }

  const today = getLocalDateString()
  const dueCount = rules.filter(
    (r) => r.isActive && r.nextRunDate <= today
  ).length

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Recurring Transactions
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Schedule repeating salary, rent, bills, or subscriptions.
          </p>
        </div>

        <button
          type="button"
          disabled={isProcessing}
          onClick={handleProcessDue}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          <PlayCircle className="h-4 w-4" />
          <span>
            {isProcessing
              ? 'Processing...'
              : `Run Due Now${dueCount > 0 ? ` (${dueCount})` : ''}`}
          </span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
          {notice}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4"
      >
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Add Recurring Rule
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Monthly Rent"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Amount (INR)
            </label>
            <input
              type="number"
              min="1"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="15000"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Type
            </label>
            <select
              value={type}
              onChange={(e) => handleTypeChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Frequency
            </label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {FREQUENCIES.map((freq) => (
                <option key={freq.value} value={freq.value}>
                  {freq.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Next Run Date
            </label>
            <input
              type="date"
              value={nextRunDate}
              onChange={(e) => setNextRunDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              required
            />
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex-1 min-w-[220px]">
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Description (optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional note"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-700"
          >
            {isSaving ? 'Saving...' : 'Schedule Rule'}
          </button>
        </div>
      </form>

      <section className="rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h3 className="font-semibold text-slate-900 dark:text-slate-100">
            Scheduled Rules ({rules.length})
          </h3>
        </div>

        {rules.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            <Repeat className="mx-auto mb-2 h-8 w-8 text-slate-400" />
            No recurring rules yet. Add one above to automate repeating entries.
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {rules.map((rule) => {
              const isDue = rule.isActive && rule.nextRunDate <= today
              return (
                <li
                  key={rule.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {rule.title}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {rule.frequency}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                        {rule.category}
                      </span>
                      {!rule.isActive && (
                        <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                          Paused
                        </span>
                      )}
                      {isDue && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                          Due
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Next run: {rule.nextRunDate}
                      {rule.description ? ` • ${rule.description}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`text-sm font-bold ${
                        rule.type === 'income'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {rule.type === 'income' ? '+' : '-'}
                      {formatINR(rule.amount)}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleToggle(rule)}
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                      title={rule.isActive ? 'Pause rule' : 'Resume rule'}
                      aria-label={rule.isActive ? 'Pause rule' : 'Resume rule'}
                    >
                      {rule.isActive ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(rule.id)}
                      className="rounded-lg border border-slate-200 p-2 text-rose-600 hover:bg-rose-50 dark:border-slate-700 dark:hover:bg-rose-950"
                      title="Delete rule"
                      aria-label="Delete rule"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

export default Recurring
