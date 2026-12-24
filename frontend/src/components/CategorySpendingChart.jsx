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
  '#2563eb',
  '#7c3aed',
  '#ec4899',
  '#06b6d4',
  '#10b981',
  '#f59e0b',
  '#f43f5e',
  '#64748b',
]

/**
 * Donut chart showing expense distribution across categories.
 */
function CategorySpendingChart({ transactions }) {
  const data = buildCategorySpendingData(transactions)
  const totalSpent = data.reduce((sum, item) => sum + item.amount, 0)

  return (
    <div className="os-card fintech-card h-full rounded-[24px] border p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold tracking-tight text-[#101A45] dark:text-white">
            Category Spending
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Expense distribution
          </p>
        </div>
        {data.length > 0 && (
          <span className="rounded-full bg-[#DCEBFF] px-3 py-1 text-xs font-bold text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300">
            {formatINR(totalSpent)}
          </span>
        )}
      </div>

      {data.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200/80 bg-slate-50/50 text-center text-sm text-slate-500 dark:border-white/10 dark:bg-white/3 dark:text-slate-400">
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
                cy="48%"
                innerRadius={54}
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
                  borderRadius: '1rem',
                  borderColor: '#e2e8f0',
                  boxShadow: '0 12px 28px -10px rgba(16, 26, 69, 0.16)',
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
