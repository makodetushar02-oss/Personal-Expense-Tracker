import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, Trash2, Wallet } from 'lucide-react'
import { createDemoBudgets } from '../config/demoMode'
import { EXPENSE_CATEGORIES } from '../data/categories'
import { deleteBudget, fetchBudgets, saveBudget } from '../services/api'
import { calculateBudgetUtilization } from '../utils/budgetCalculations'
import { formatINR } from '../utils/formatCurrency'

const BUDGET_OPTIONS = ['Overall', ...EXPENSE_CATEGORIES]
const PRESET_LIMITS = [2000, 5000, 10000, 20000]

const STATUS_STYLES = {
  ok: {
    bar: 'bg-gradient-to-r from-[#3B82F6] to-[#2563EB]',
    ring: '#2563eb',
    badge: 'bg-[#DCEBFF] text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300',
    label: 'On Track',
  },
  warning: {
    bar: 'bg-gradient-to-r from-amber-400 to-amber-500',
    ring: '#f59e0b',
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
    label: 'Near Limit (80%+)',
  },
  exceeded: {
    bar: 'bg-gradient-to-r from-rose-500 to-pink-600',
    ring: '#e11d48',
    badge: 'bg-[#F6D8F1] text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
    label: 'Exceeded',
  },
}

function getCurrentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

/**
 * Budgets page combining a circular budget health spotlight, quick-preset
 * budget setter, and category utilization matrix.
 */
function Budgets({ transactions, onBudgetsChange, isDemoMode = false }) {
  const [month, setMonth] = useState(getCurrentMonth)
  const [budgets, setBudgets] = useState([])
  const [category, setCategory] = useState('Overall')
  const [limit, setLimit] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const demoStoreRef = useRef({})

  useEffect(() => {
    if (isDemoMode) {
      if (!demoStoreRef.current[month]) {
        demoStoreRef.current[month] = createDemoBudgets(month)
      }
      const data = demoStoreRef.current[month]
      setBudgets(data)
      setError('')
      setIsLoading(false)
      onBudgetsChange?.(month, data)
      return
    }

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
  }, [month, onBudgetsChange, isDemoMode])

  async function handleSave(e) {
    e.preventDefault()
    const numericLimit = Number(limit)
    if (!Number.isFinite(numericLimit) || numericLimit < 1) {
      setError('Please enter a budget limit of at least ₹1.')
      return
    }

    if (isDemoMode) {
      setError('')
      const rounded = Math.round(numericLimit * 100) / 100
      const existing = budgets.find((b) => b.category === category)
      const saved = existing
        ? { ...existing, limit: rounded }
        : {
            id: `demo-budget-${month}-${category}-${Date.now()}`,
            month,
            category,
            limit: rounded,
          }
      const next = existing
        ? budgets.map((b) => (b.category === saved.category ? saved : b))
        : [...budgets, saved]
      demoStoreRef.current[month] = next
      setBudgets(next)
      onBudgetsChange?.(month, next)
      setLimit('')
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
    if (isDemoMode) {
      const next = budgets.filter((b) => b.id !== id)
      demoStoreRef.current[month] = next
      setBudgets(next)
      onBudgetsChange?.(month, next)
      return
    }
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

  const overallBudget = utilizationList.find((b) => b.category === 'Overall')
  const categoryOnlyList = utilizationList.filter((b) => b.category !== 'Overall')
  const aggregateLimit = categoryOnlyList.reduce((sum, b) => sum + b.limit, 0)
  const aggregateSpent = categoryOnlyList.reduce((sum, b) => sum + b.spent, 0)

  const spotlight = overallBudget || {
    category: 'Combined Categories',
    limit: aggregateLimit,
    spent: aggregateSpent,
    remaining: aggregateLimit - aggregateSpent,
    percentage:
      aggregateLimit > 0
        ? Math.round((aggregateSpent / aggregateLimit) * 100)
        : 0,
    status:
      aggregateLimit === 0
        ? 'ok'
        : aggregateSpent >= aggregateLimit
          ? 'exceeded'
          : aggregateSpent >= aggregateLimit * 0.8
            ? 'warning'
            : 'ok',
  }

  const ringRadius = 50
  const ringCircumference = 2 * Math.PI * ringRadius
  const clampedPct = Math.min(Math.max(spotlight.percentage, 0), 100)
  const ringOffset = ringCircumference * (1 - clampedPct / 100)
  const spotlightStyle = STATUS_STYLES[spotlight.status] || STATUS_STYLES.ok

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#101A45] sm:text-[28px] dark:text-white">
            Monthly Budgets
          </h2>
          <p className="mt-1 text-sm text-[#101A45]/70 dark:text-slate-300">
            Plan monthly limits, monitor burn rate, and stay ahead of overspending.
          </p>
        </div>

        <input
          type="month"
          value={month}
          onChange={(e) => e.target.value && setMonth(e.target.value)}
          aria-label="Select budget month"
          className="fintech-input rounded-full border px-4 py-2 text-sm font-semibold shadow-2xs"
        />
      </div>

      {warnings.length > 0 && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-[20px] border border-amber-200/90 bg-amber-50/90 p-4 text-sm text-amber-900 shadow-xs backdrop-blur-md dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-300" />
          <div>
            <p className="font-bold">Budget Alerts for {month}</p>
            <p className="mt-0.5 text-xs text-amber-800 dark:text-amber-300">
              {warnings
                .map((w) => `${w.category} (${w.percentage}% used)`)
                .join(' • ')}
            </p>
          </div>
        </div>
      )}

      {/* Upper Split: Health Ring Spotlight (5 cols) + Budget Setter (7 cols) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="fintech-card flex flex-col justify-between rounded-[24px] border p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Budget Health
              </p>
              <h3 className="mt-0.5 text-lg font-bold text-[#101A45] dark:text-white">
                {overallBudget ? 'Overall Monthly Cap' : 'Allocated Summary'}
              </h3>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${spotlightStyle.badge}`}
            >
              {utilizationList.length === 0 ? 'No Cap Yet' : spotlightStyle.label}
            </span>
          </div>

          <div className="my-5 flex items-center gap-5">
            <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
              <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  className="text-slate-200/80 dark:text-white/10"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={ringRadius}
                  fill="none"
                  stroke={spotlightStyle.ring}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute text-center">
                <p className="text-2xl font-extrabold text-[#101A45] dark:text-white">
                  {spotlight.percentage}%
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Used
                </p>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Spent</p>
                <p className="text-base font-bold text-[#101A45] dark:text-white">
                  {formatINR(spotlight.spent)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Limit</p>
                <p className="text-base font-bold text-[#2563EB] dark:text-blue-400">
                  {formatINR(spotlight.limit)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs font-medium text-slate-500 dark:border-white/10 dark:text-slate-400">
            <span>{month}</span>
            <span>
              {spotlight.remaining >= 0
                ? `${formatINR(spotlight.remaining)} remaining`
                : `${formatINR(Math.abs(spotlight.remaining))} over budget`}
            </span>
          </div>
        </section>

        <form
          onSubmit={handleSave}
          className="fintech-card flex flex-col justify-between rounded-[24px] border p-6 lg:col-span-7 space-y-5"
        >
          <div>
            <h3 className="text-lg font-bold tracking-tight text-[#101A45] dark:text-white">
              Set Monthly or Category Budget
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Create a new spending limit or update an existing one for {month}.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="budget-category"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
              >
                Category
              </label>
              <select
                id="budget-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="fintech-input mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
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
                className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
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
                className="fintech-input mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-slate-400">
                Quick fill:
              </span>
              {PRESET_LIMITS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setLimit(String(preset))}
                  className="rounded-full border border-blue-200/80 bg-[#DCEBFF]/70 px-3 py-1 text-xs font-semibold text-[#2563EB] transition-colors hover:bg-[#DCEBFF] dark:border-blue-400/20 dark:bg-blue-500/15 dark:text-blue-300"
                >
                  {formatINR(preset)}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="hero-cta-btn inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              <Wallet className="h-4 w-4" />
              <span>{isSaving ? 'Saving...' : 'Save Budget'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Category Progress Matrix */}
      {isLoading ? (
        <div className="fintech-card rounded-[24px] border p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          Loading budgets...
        </div>
      ) : utilizationList.length === 0 ? (
        <div className="fintech-card flex flex-col items-center justify-center rounded-[24px] border border-dashed p-10 text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCEBFF] text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300">
            <CheckCircle2 className="h-5 w-5" />
          </span>
          <p className="text-sm font-bold text-[#101A45] dark:text-white">
            No budgets configured for {month}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Set an Overall cap or category-specific limits above to track monthly spending.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {utilizationList.map((item) => {
            const style = STATUS_STYLES[item.status]
            return (
              <div
                key={item.id}
                className="os-card fintech-card rounded-[24px] border p-5 space-y-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-[#101A45] dark:text-white">
                      {item.category === 'Overall'
                        ? 'Overall Monthly Budget'
                        : item.category}
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {formatINR(item.spent)} spent of {formatINR(item.limit)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${style.badge}`}
                    >
                      {style.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                      aria-label={`Delete ${item.category} budget`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${style.bar}`}
                    style={{ width: `${Math.min(item.percentage, 100)}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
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
