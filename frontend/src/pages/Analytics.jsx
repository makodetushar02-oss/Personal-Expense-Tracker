import { useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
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

/**
 * Analytics page providing daily/weekly/monthly/yearly spending charts,
 * monthly income/expense/savings summaries, and category-wise analysis.
 */
function Analytics({ transactions }) {
  const [period, setPeriod] = useState('daily')

  const periodData = buildPeriodSpending(transactions, period)
  const monthlySummaries = buildMonthlySummaries(transactions)
  const categoryBreakdown = buildCategoryBreakdown(transactions)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Analytics</h2>
        <p className="mt-1 text-sm text-slate-600">
          Daily, weekly, monthly, yearly, and category-wise spending insights.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              Spending Over Time
            </h3>
            <p className="text-xs text-slate-500">
              Expense totals grouped by {period} period
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1" role="group">
            {PERIODS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPeriod(item.id)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  period === item.id
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {periodData.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-sm text-slate-500">
            No expense data available yet.
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={periodData}
                margin={{ top: 8, right: 12, left: 8, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#475569', fontSize: 12 }}
                />
                <YAxis
                  tick={{ fill: '#475569', fontSize: 12 }}
                  tickFormatter={(value) => formatINR(value)}
                  width={80}
                />
                <Tooltip
                  formatter={(value) => [formatINR(value), 'Spent']}
                  contentStyle={{
                    borderRadius: '0.75rem',
                    borderColor: '#e2e8f0',
                  }}
                />
                <Bar
                  dataKey="amount"
                  fill="#0ea5e9"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={56}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h3 className="text-lg font-semibold text-slate-900">
            Monthly Summaries
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            Income, expenses, and net savings per month
          </p>

          {monthlySummaries.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No monthly records yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-2 pr-4 font-semibold">Month</th>
                    <th className="py-2 px-3 font-semibold text-right">
                      Income
                    </th>
                    <th className="py-2 px-3 font-semibold text-right">
                      Expenses
                    </th>
                    <th className="py-2 pl-3 font-semibold text-right">
                      Savings
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {monthlySummaries.map((row) => (
                    <tr key={row.month}>
                      <td className="py-3 pr-4 font-medium text-slate-800">
                        {row.month}
                      </td>
                      <td className="py-3 px-3 text-right text-emerald-600 font-medium">
                        {formatINR(row.income)}
                      </td>
                      <td className="py-3 px-3 text-right text-rose-600 font-medium">
                        {formatINR(row.expenses)}
                      </td>
                      <td
                        className={`py-3 pl-3 text-right font-semibold ${
                          row.savings >= 0 ? 'text-slate-900' : 'text-rose-600'
                        }`}
                      >
                        {formatINR(row.savings)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h3 className="text-lg font-semibold text-slate-900">
            Category-Wise Analysis
          </h3>
          <p className="mb-4 text-xs text-slate-500">
            Share of total expenses by category
          </p>

          {categoryBreakdown.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No expense categories to analyze yet.
            </p>
          ) : (
            <div className="space-y-4">
              {categoryBreakdown.map((item) => (
                <div key={item.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-800">
                      {item.category}
                    </span>
                    <span className="text-slate-600">
                      {formatINR(item.amount)}{' '}
                      <span className="text-xs text-slate-400">
                        ({item.percentage}%)
                      </span>
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-600"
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
