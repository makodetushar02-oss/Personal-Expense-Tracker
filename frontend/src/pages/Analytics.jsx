import { useId, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { BarChart3, Flame, Sparkles, TrendingUp } from 'lucide-react'
import {
  buildCategoryBreakdown,
  buildMonthlySummaries,
  buildPeriodSpending,
} from '../utils/analyticsCalculations'
import { formatINR } from '../utils/formatCurrency'

const PERIODS = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
]

const SHARE_BAR_CLASSES = [
  'bg-gradient-to-r from-[#3B82F6] to-[#2563EB]',
  'bg-gradient-to-r from-violet-500 to-indigo-600',
  'bg-gradient-to-r from-pink-500 to-rose-500',
  'bg-gradient-to-r from-cyan-500 to-blue-500',
  'bg-gradient-to-r from-emerald-500 to-teal-500',
]

/**
 * Analytics page with period controls, live insight highlights, full-width
 * trend canvas, monthly financial ledger, and ranked category shares.
 */
function Analytics({ transactions }) {
  const [period, setPeriod] = useState('daily')
  const gradId = useId().replace(/:/g, '')

  const periodData = buildPeriodSpending(transactions, period)
  const monthlySummaries = buildMonthlySummaries(transactions)
  const categoryBreakdown = buildCategoryBreakdown(transactions)

  const totalPeriodSpend = periodData.reduce((sum, item) => sum + item.amount, 0)
  const topCategory = categoryBreakdown[0] || null
  const bestSavingsMonth = monthlySummaries.reduce(
    (best, row) => (!best || row.savings > best.savings ? row : best),
    null
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#101A45] sm:text-[28px] dark:text-white">
            Analytics & Reports
          </h2>
          <p className="mt-1 text-sm text-[#101A45]/70 dark:text-slate-300">
            Explore spending velocity across time horizons and category shares.
          </p>
        </div>

        <div
          className="inline-flex rounded-full border border-white/85 bg-white/85 p-1 shadow-xs backdrop-blur-md dark:border-white/12 dark:bg-slate-900/80"
          role="group"
          aria-label="Spending period"
        >
          {PERIODS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPeriod(item.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                period === item.id
                  ? 'bg-gradient-to-r from-[#3B82F6] to-[#2563EB] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#101A45] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inline 3-Metric Insight Ribbon */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="fintech-card flex items-center gap-3.5 rounded-[20px] border p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#DCEBFF] text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300">
            <TrendingUp className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {period} Spend Total
            </p>
            <p className="truncate text-lg font-extrabold text-[#101A45] dark:text-white">
              {formatINR(totalPeriodSpend)}
            </p>
          </div>
        </div>

        <div className="fintech-card flex items-center gap-3.5 rounded-[20px] border p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#F6D8F1] text-rose-600 dark:bg-pink-500/20 dark:text-pink-300">
            <Flame className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Top Expense Category
            </p>
            <p className="truncate text-lg font-extrabold text-[#101A45] dark:text-white">
              {topCategory
                ? `${topCategory.category} (${topCategory.percentage}%)`
                : 'No expenses yet'}
            </p>
          </div>
        </div>

        <div className="fintech-card flex items-center gap-3.5 rounded-[20px] border p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#E7D5FF] text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
            <Sparkles className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Best Savings Month
            </p>
            <p className="truncate text-lg font-extrabold text-[#101A45] dark:text-white">
              {bestSavingsMonth
                ? `${bestSavingsMonth.month} (${formatINR(bestSavingsMonth.savings)})`
                : 'No records yet'}
            </p>
          </div>
        </div>
      </section>

      {/* Full-Width Trend Canvas */}
      <section className="fintech-card rounded-[24px] border p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold tracking-tight text-[#101A45] dark:text-white">
              Spending Over Time
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Expense totals grouped by {period} interval
            </p>
          </div>
          <span className="rounded-full bg-[#DCEBFF] px-3 py-1 text-xs font-semibold capitalize text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300">
            {period} view
          </span>
        </div>

        {periodData.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200/80 bg-slate-50/50 text-center dark:border-white/10 dark:bg-white/3">
            <BarChart3 className="mb-2 h-8 w-8 text-slate-400" />
            <p className="text-sm font-semibold text-[#101A45] dark:text-white">
              No expense data available yet
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Record expenses to visualize your spending trends.
            </p>
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={periodData}
                margin={{ top: 8, right: 12, left: 8, bottom: 0 }}
              >
                <defs>
                  <linearGradient id={`bar-${gradId}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#1d4ed8" />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e2e8f0"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#475569', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  tickFormatter={(value) => formatINR(value)}
                  width={80}
                />
                <Tooltip
                  formatter={(value) => [formatINR(value), 'Spent']}
                  contentStyle={{
                    borderRadius: '1rem',
                    borderColor: '#e2e8f0',
                    boxShadow: '0 12px 28px -10px rgba(16, 26, 69, 0.16)',
                  }}
                />
                <Bar
                  dataKey="amount"
                  fill={`url(#bar-${gradId})`}
                  radius={[10, 10, 4, 4]}
                  maxBarSize={52}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Bottom Split: Monthly Financial Statement + Category Share */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="fintech-card rounded-[24px] border p-6 lg:col-span-7">
          <h3 className="text-lg font-bold tracking-tight text-[#101A45] dark:text-white">
            Monthly Summaries
          </h3>
          <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
            Income, expenses, and net monthly savings
          </p>

          {monthlySummaries.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No monthly records yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:text-slate-400">
                  <tr>
                    <th className="py-2.5 pr-4">Month</th>
                    <th className="px-3 py-2.5 text-right">Income</th>
                    <th className="px-3 py-2.5 text-right">Expenses</th>
                    <th className="py-2.5 pl-3 text-right">Net Savings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/90 dark:divide-white/6">
                  {monthlySummaries.map((row) => (
                    <tr
                      key={row.month}
                      className="transition-colors hover:bg-blue-50/40 dark:hover:bg-white/4"
                    >
                      <td className="py-3 pr-4 font-semibold text-[#101A45] dark:text-white">
                        {row.month}
                      </td>
                      <td className="px-3 py-3 text-right font-medium text-emerald-600 dark:text-emerald-400">
                        {formatINR(row.income)}
                      </td>
                      <td className="px-3 py-3 text-right font-medium text-rose-600 dark:text-rose-400">
                        {formatINR(row.expenses)}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            row.savings >= 0
                              ? 'bg-[#DCEBFF] text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300'
                              : 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300'
                          }`}
                        >
                          {formatINR(row.savings)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="fintech-card rounded-[24px] border p-6 lg:col-span-5">
          <h3 className="text-lg font-bold tracking-tight text-[#101A45] dark:text-white">
            Category Breakdown
          </h3>
          <p className="mb-5 text-xs text-slate-500 dark:text-slate-400">
            Ranked share of total spending
          </p>

          {categoryBreakdown.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No expense categories to analyze yet.
            </p>
          ) : (
            <div className="space-y-4">
              {categoryBreakdown.map((item, idx) => (
                <div key={item.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-[#101A45] dark:text-white">
                      {item.category}
                    </span>
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      {formatINR(item.amount)}{' '}
                      <span className="text-xs text-slate-400">
                        ({item.percentage}%)
                      </span>
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        SHARE_BAR_CLASSES[idx % SHARE_BAR_CLASSES.length]
                      }`}
                      style={{ width: `${Math.min(item.percentage, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default Analytics
