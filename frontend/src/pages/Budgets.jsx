import { useEffect, useState } from 'react'
import { AlertTriangle, Trash2, Wallet } from 'lucide-react'
import { EXPENSE_CATEGORIES } from '../data/categories'
import { deleteBudget, fetchBudgets, saveBudget } from '../services/api'
import { calculateBudgetUtilization } from '../utils/budgetCalculations'
import { formatINR } from '../utils/formatCurrency'

const BUDGET_OPTIONS = ['Overall', ...EXPENSE_CATEGORIES]

const STATUS_STYLES = {
  ok: {
    bar: 'bg-emerald-600',
    badge: 'bg-emerald-50 text-emerald-700',
    label: 'On Track',
  },
  warning: {
    bar: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-700',
    label: 'Near Limit (80%+)',
  },
  exceeded: {
    bar: 'bg-rose-600',
    badge: 'bg-rose-50 text-rose-700',
    label: 'Exceeded',
  },
}

function getCurrentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

/**
 * Budgets page for setting monthly/category budgets, tracking utilization,
 * and surfacing warnings when spending approaches or exceeds limits.
 */
function Budgets({ transactions, onBudgetsChange }) {
  const [month, setMonth] = useState(getCurrentMonth)
  const [budgets, setBudgets] = useState([])
  const [category, setCategory] = useState('Overall')
  const [limit, setLimit] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    let isMounted = true
    async function loadBudgets() {
      try {
        setIsLoading(true)
        const data = await fetchBudgets(month)
        if (isMounted) {
          setBudgets(data)
          setError('')
          onBudgetsChange?.(month, data)
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load budgets.')
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    loadBudgets()
    return () => {
      isMounted = false
    }
  }, [month, onBudgetsChange])

  async function handleSave(e) {
    e.preventDefault()
    const numericLimit = Number(limit)
    if (!Number.isFinite(numericLimit) || numericLimit < 1) {
      setError('Please enter a budget limit of at least ₹1.')
      return
    }

    try {
      setIsSaving(true)
      setError('')
      const saved = await saveBudget({
        month,
        category,
        limit: Math.round(numericLimit * 100) / 100,
      })
      const exists = budgets.some((b) => b.category === saved.category)
      const next = exists
        ? budgets.map((b) => (b.category === saved.category ? saved : b))
        : [...budgets, saved]
      setBudgets(next)
      onBudgetsChange?.(month, next)
      setLimit('')
    } catch (err) {
      setError(err.message || 'Failed to save budget.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(id) {
    try {
      await deleteBudget(id)
      const next = budgets.filter((b) => b.id !== id)
      setBudgets(next)
      onBudgetsChange?.(month, next)
    } catch (err) {
      setError(err.message || 'Failed to delete budget.')
    }
  }

  const utilizationList = calculateBudgetUtilization(
    budgets,
    transactions,
    month
  )
  const warnings = utilizationList.filter((b) => b.status !== 'ok')

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Budgets</h2>
          <p className="mt-1 text-sm text-slate-600">
            Set monthly and category spending limits and track utilization.
          </p>
        </div>

        <input
          type="month"
          value={month}
          onChange={(e) => e.target.value && setMonth(e.target.value)}
          aria-label="Select budget month"
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />
      </div>

      {warnings.length > 0 && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">Budget Alerts for {month}</p>
            <p className="mt-0.5 text-xs text-amber-800">
              {warnings
                .map((w) => `${w.category} (${w.percentage}% used)`)
                .join(' • ')}
            </p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
      >
        <h3 className="text-lg font-semibold text-slate-900">
          Set Monthly / Category Budget
        </h3>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="budget-category"
              className="block text-sm font-medium text-slate-700"
            >
              Category
            </label>
            <select
              id="budget-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              {BUDGET_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'Overall' ? 'Overall Monthly Budget' : opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="budget-limit"
              className="block text-sm font-medium text-slate-700"
            >
              Monthly Limit (₹)
            </label>
            <input
              id="budget-limit"
              type="number"
              min="1"
              step="1"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              placeholder="e.g. 15000"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-60"
            >
              <Wallet className="h-4 w-4" />
              <span>{isSaving ? 'Saving...' : 'Save Budget'}</span>
            </button>
          </div>
        </div>
      </form>

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Loading budgets...
        </div>
      ) : utilizationList.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No budgets set for {month} yet. Add an Overall or category budget above.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {utilizationList.map((item) => {
            const style = STATUS_STYLES[item.status]
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h4 className="font-semibold text-slate-900">
                      {item.category === 'Overall'
                        ? 'Overall Monthly Budget'
                        : item.category}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {formatINR(item.spent)} spent of {formatINR(item.limit)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${style.badge}`}
                    >
                      {style.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      aria-label={`Delete ${item.category} budget`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${style.bar}`}
                    style={{ width: `${Math.min(item.percentage, 100)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>{item.percentage}% used</span>
                  <span>
                    {item.remaining >= 0
                      ? `${formatINR(item.remaining)} remaining`
                      : `${formatINR(Math.abs(item.remaining))} over budget`}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default Budgets
