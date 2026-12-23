import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { buildCategorySpendingData } from '../utils/chartData'
import { formatINR } from '../utils/formatCurrency'

const CATEGORY_COLORS = [
  '#10b981',
  '#3b82f6',
  '#f59e0b',
  '#8b5cf6',
  '#f43f5e',
  '#06b6d4',
  '#ec4899',
  '#64748b',
]

/**
 * Donut chart showing expense distribution across categories.
 */
function CategorySpendingChart({ transactions }) {
  const data = buildCategorySpendingData(transactions)
  const totalSpent = data.reduce((sum, item) => sum + item.amount, 0)

  return (
    <div className="os-card rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-white/8 dark:bg-[#12151e]">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            Category Spending
          </h3>
          <p className="text-xs text-slate-500">
            Breakdown of expenses by category
          </p>
        </div>
        {data.length > 0 && (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-white/5 dark:text-slate-200">
            {formatINR(totalSpent)}
          </span>
        )}
      </div>

      {data.length === 0 ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-500">
          Add an expense transaction to see category breakdown.
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="amount"
                nameKey="category"
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={84}
                paddingAngle={3}
              >
                {data.map((entry, index) => (
                  <Cell
                    key={entry.category}
                    fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => [formatINR(value), 'Spent']}
                contentStyle={{
                  borderRadius: '0.75rem',
                  borderColor: '#e2e8f0',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

export default CategorySpendingChart
