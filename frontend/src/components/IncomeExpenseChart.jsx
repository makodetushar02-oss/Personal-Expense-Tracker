import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { buildIncomeVsExpenseData } from '../utils/chartData'
import { formatINR } from '../utils/formatCurrency'

const BAR_COLORS = {
  Income: '#2563eb',
  Expenses: '#ec4899',
}

/**
 * Bar chart comparing total recorded income against total expenses.
 */
function IncomeExpenseChart({ transactions }) {
  const data = buildIncomeVsExpenseData(transactions)

  return (
    <div className="os-card fintech-card h-full rounded-[24px] border p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold tracking-tight text-[#101A45] dark:text-white">
            Income vs. Expenses
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Overall cash flow comparison in INR (₹)
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#2563EB]" />
            Income
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#EC4899]" />
            Expenses
          </span>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#475569', fontSize: 12, fontWeight: 500 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 12 }}
              tickFormatter={(value) => formatINR(value)}
              width={80}
            />
            <Tooltip
              formatter={(value) => [formatINR(value), 'Amount']}
              contentStyle={{
                borderRadius: '1rem',
                borderColor: '#e2e8f0',
                boxShadow: '0 12px 28px -10px rgba(16, 26, 69, 0.16)',
              }}
            />
            <Bar dataKey="amount" radius={[12, 12, 4, 4]} maxBarSize={76}>
              {data.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={BAR_COLORS[entry.name] || '#64748b'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default IncomeExpenseChart
