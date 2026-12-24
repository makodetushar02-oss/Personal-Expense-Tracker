import { useState } from 'react'
import { CalendarClock, Pause, Play, PlayCircle, Repeat, Trash2 } from 'lucide-react'
import { advanceDemoRunDate } from '../config/demoMode'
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
 * Recurring Transactions page structured as a split automation hub:
 * top status strip, left scheduler panel, and right rule timeline stream.
 */
function Recurring({
  rules,
  setRules,
  onTransactionsCreated,
  isDemoMode = false,
}) {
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

    if (isDemoMode) {
      const created = {
        id: `demo-rec-${Date.now()}`,
        title: title.trim(),
        amount: Math.round(numericAmount * 100) / 100,
        type,
        category,
        frequency,
        nextRunDate,
        description: description.trim(),
        isActive: true,
      }
      setRules((prev) => [created, ...prev])
      setTitle('')
      setAmount('')
      setDescription('')
      setError('')
      setNotice('Recurring rule scheduled (demo mode).')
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
    if (isDemoMode) {
      setError('')
      setRules((prev) =>
        prev.map((r) =>
          r.id === rule.id ? { ...r, isActive: !r.isActive } : r
        )
      )
      return
    }
    try {
      setError('')
      const updated = await toggleRecurringTransaction(rule.id, !rule.isActive)
      setRules((prev) => prev.map((r) => (r.id === updated.id ? updated : r)))
    } catch (err) {
      setError(err.message || 'Failed to update recurring rule.')
    }
  }

  async function handleDelete(id) {
    if (isDemoMode) {
      setError('')
      setRules((prev) => prev.filter((r) => r.id !== id))
      return
    }
    try {
      setError('')
      await deleteRecurringTransaction(id)
      setRules((prev) => prev.filter((r) => r.id !== id))
    } catch (err) {
      setError(err.message || 'Failed to delete recurring rule.')
    }
  }

  async function handleProcessDue() {
    if (isDemoMode) {
      setError('')
      const todayStr = getLocalDateString()
      const dueRules = rules.filter(
        (r) => r.isActive && r.nextRunDate <= todayStr
      )
      if (dueRules.length === 0) {
        setNotice('No recurring transactions are due today.')
        return
      }
      const createdTransactions = dueRules.map((rule, idx) => ({
        id: `demo-tx-rec-${Date.now()}-${idx}`,
        title: rule.title,
        amount: rule.amount,
        type: rule.type,
        category: rule.category,
        description: rule.description || `Recurring (${rule.frequency})`,
        date: todayStr,
      }))
      setRules((prev) =>
        prev.map((r) =>
          r.isActive && r.nextRunDate <= todayStr
            ? { ...r, nextRunDate: advanceDemoRunDate(r.nextRunDate, r.frequency) }
            : r
        )
      )
      if (onTransactionsCreated) {
        onTransactionsCreated(createdTransactions)
      }
      setNotice(
        `Recorded ${createdTransactions.length} due transaction(s) in demo mode.`
      )
      return
    }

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
  const activeCount = rules.filter((r) => r.isActive).length
  const dueCount = rules.filter(
    (r) => r.isActive && r.nextRunDate <= today
  ).length

  return (
    <div className="space-y-6">
      {/* Top Automation Strip */}
      <div className="fintech-card flex flex-wrap items-center justify-between gap-4 rounded-[24px] border p-6">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#DCEBFF] to-[#E7D5FF] text-[#2563EB] dark:from-blue-500/20 dark:to-purple-500/20 dark:text-blue-300">
            <CalendarClock className="h-6 w-6" />
          </span>
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-[#101A45] sm:text-2xl dark:text-white">
              Recurring Automation
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
              {activeCount} active rules • {dueCount} due today ({today})
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={isProcessing}
          onClick={handleProcessDue}
          className="hero-cta-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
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
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
        >
          {notice}
        </div>
      )}

      {/* Split Workspace: Scheduler Form (5 cols) + Rule Stream (7 cols) */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="fintech-card rounded-[24px] border p-6 space-y-4 lg:col-span-5"
        >
          <div>
            <h3 className="text-lg font-bold tracking-tight text-[#101A45] dark:text-white">
              Schedule New Rule
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Automate repeating salary, rent, or subscriptions.
            </p>
          </div>

          <div className="space-y-3.5">
            <div>
              <label
                htmlFor="rec-title"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                Title
              </label>
              <input
                id="rec-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Monthly Rent"
                className="fintech-input mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="rec-amount"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                >
                  Amount (₹)
                </label>
                <input
                  id="rec-amount"
                  type="number"
                  min="1"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="15000"
                  className="fintech-input mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="rec-type"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                >
                  Type
                </label>
                <select
                  id="rec-type"
                  value={type}
                  onChange={(e) => handleTypeChange(e.target.value)}
                  className="fintech-input mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="rec-category"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                >
                  Category
                </label>
                <select
                  id="rec-category"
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
                  htmlFor="rec-frequency"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
                >
                  Frequency
                </label>
                <select
                  id="rec-frequency"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="fintech-input mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                >
                  {FREQUENCIES.map((freq) => (
                    <option key={freq.value} value={freq.value}>
                      {freq.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="rec-next-date"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                Next Run Date
              </label>
              <input
                id="rec-next-date"
                type="date"
                value={nextRunDate}
                onChange={(e) => setNextRunDate(e.target.value)}
                className="fintech-input mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                required
              />
            </div>

            <div>
              <label
                htmlFor="rec-description"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                Note <span className="font-normal lowercase text-slate-400">(optional)</span>
              </label>
              <input
                id="rec-description"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional note"
                className="fintech-input mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="hero-cta-btn w-full rounded-full py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {isSaving ? 'Saving...' : 'Schedule Rule'}
          </button>
        </form>

        <section className="fintech-card overflow-hidden rounded-[24px] border lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-200/70 px-6 py-4 dark:border-white/10">
            <h3 className="text-lg font-bold tracking-tight text-[#101A45] dark:text-white">
              Scheduled Rules
            </h3>
            <span className="rounded-full bg-[#DCEBFF] px-2.5 py-0.5 text-xs font-semibold text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300">
              {rules.length} total
            </span>
          </div>

          {rules.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCEBFF] text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300">
                <Repeat className="h-5 w-5" />
              </span>
              <p className="text-sm font-semibold text-[#101A45] dark:text-white">
                No recurring rules yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Schedule repeating bills, rent, or salary on the left.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100/90 dark:divide-white/6">
              {rules.map((rule) => {
                const isDue = rule.isActive && rule.nextRunDate <= today
                return (
                  <li
                    key={rule.id}
                    className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 transition-colors hover:bg-blue-50/40 dark:hover:bg-white/4"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                          !rule.isActive
                            ? 'bg-slate-300 dark:bg-slate-600'
                            : isDue
                              ? 'bg-amber-500'
                              : 'bg-[#2563EB]'
                        }`}
                      />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-[#101A45] dark:text-white">
                            {rule.title}
                          </span>
                          <span className="rounded-full bg-[#DCEBFF] px-2.5 py-0.5 text-[11px] font-semibold capitalize text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300">
                            {rule.frequency}
                          </span>
                          <span className="rounded-full bg-[#E7D5FF]/70 px-2.5 py-0.5 text-[11px] font-medium text-[#101A45] dark:bg-indigo-500/20 dark:text-indigo-200">
                            {rule.category}
                          </span>
                          {!rule.isActive && (
                            <span className="rounded-full bg-slate-200/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
                              Paused
                            </span>
                          )}
                          {isDue && (
                            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                              Due
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Next run: {rule.nextRunDate}
                          {rule.description ? ` • ${rule.description}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span
                        className={`text-sm font-extrabold ${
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
                        className="rounded-xl border border-slate-200/80 bg-white/80 p-2 text-slate-600 transition-colors hover:border-[#2563EB] hover:text-[#2563EB] dark:border-white/12 dark:bg-white/5 dark:text-slate-300"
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
                        className="rounded-xl border border-slate-200/80 bg-white/80 p-2 text-rose-600 transition-colors hover:bg-rose-50 dark:border-white/12 dark:bg-white/5 dark:hover:bg-rose-500/15"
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
    </div>
  )
}

export default Recurring
