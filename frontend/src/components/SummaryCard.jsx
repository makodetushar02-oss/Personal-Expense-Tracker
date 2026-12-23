import { formatINR } from '../utils/formatCurrency'

const VARIANT_STYLES = {
  balance: {
    badge: 'bg-slate-100 text-slate-700',
    value: 'text-slate-900',
  },
  income: {
    badge: 'bg-emerald-50 text-emerald-700',
    value: 'text-emerald-700',
  },
  expense: {
    badge: 'bg-rose-50 text-rose-700',
    value: 'text-rose-700',
  },
  savings: {
    badge: 'bg-indigo-50 text-indigo-700',
    value: 'text-indigo-700',
  },
}

/**
 * Reusable KPI summary card for the dashboard header row.
 */
function SummaryCard({ title, amount, subtitle, icon: Icon, variant = 'balance' }) {
  const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.balance

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className={`mt-2 text-2xl font-bold tracking-tight ${styles.value}`}>
            {formatINR(amount)}
          </p>
        </div>

        <div className={`rounded-xl p-2.5 ${styles.badge}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      {subtitle && (
        <p className="mt-3 text-xs text-slate-500">{subtitle}</p>
      )}
    </div>
  )
}

export default SummaryCard
