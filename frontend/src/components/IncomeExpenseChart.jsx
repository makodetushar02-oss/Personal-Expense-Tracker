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
  Income: '#10b981',
  Expenses: '#f43f5e',
}

/**
 * Bar chart comparing total recorded income against total expenses.
 */
function IncomeExpenseChart({ transactions }) {
  const data = buildIncomeVsExpenseData(transactions)

  return (
    <div className="os-card rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-white/8 dark:bg-[#12151e]">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-slate-900">
          Income vs. Expenses
        </h3>
        <p className="text-xs text-slate-500">
          Overall comparison in INR (₹)
        </p>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 12 }} />
            <YAxis
              tick={{ fill: '#475569', fontSize: 12 }}
              tickFormatter={(value) => formatINR(value)}
              width={80}
            />
            <Tooltip
              formatter={(value) => [formatINR(value), 'Amount']}
              contentStyle={{
                borderRadius: '0.75rem',
                borderColor: '#e2e8f0',
              }}
            />
            <Bar dataKey="amount" radius={[8, 8, 0, 0]} maxBarSize={72}>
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
