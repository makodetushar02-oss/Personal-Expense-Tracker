import { formatINR } from '../utils/formatCurrency'

const VARIANT_STYLES = {
  balance: {
    badge: 'bg-slate-100 text-slate-700 dark:bg-indigo-500/15 dark:text-indigo-300',
    value: 'text-slate-900 dark:text-white',
    stroke: '#6366f1',
    sparkPath: 'M2 22 L18 19 L34 21 L50 14 L66 16 L82 9 L98 11 L118 4',
  },
  income: {
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
    value: 'text-emerald-700 dark:text-emerald-400',
    stroke: '#10b981',
    sparkPath: 'M2 23 L20 20 L36 16 L52 18 L68 11 L86 13 L102 6 L118 5',
  },
  expense: {
    badge: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
    value: 'text-rose-700 dark:text-rose-400',
    stroke: '#f43f5e',
    sparkPath: 'M2 20 L18 18 L34 22 L50 12 L68 8 L86 15 L102 17 L118 19',
  },
  savings: {
    badge: 'bg-indigo-50 text-indigo-700 dark:bg-cyan-500/15 dark:text-cyan-300',
    value: 'text-indigo-700 dark:text-cyan-300',
    stroke: '#06b6d4',
    sparkPath: 'M2 22 L18 17 L34 19 L52 13 L68 7 L86 12 L102 9 L118 4',
  },
}

/**
 * Reusable KPI summary card for the dashboard header row.
 */
function SummaryCard({
  title,
  amount,
  subtitle,
  icon: Icon,
  variant = 'balance',
  className = '',
}) {
  const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.balance

  return (
    <div
      className={`os-card rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-white/8 dark:bg-[#12151e] ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className={`mt-2 text-2xl font-bold tracking-tight ${styles.value}`}>
            {formatINR(amount)}
          </p>
        </div>

        <div className={`rounded-xl p-2.5 ${styles.badge}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        {subtitle ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
        ) : (
          <span />
        )}
        <svg
          viewBox="0 0 120 26"
          className="h-6 w-20 shrink-0 opacity-85"
          aria-hidden="true"
        >
          <path
            d={styles.sparkPath}
            fill="none"
            stroke={styles.stroke}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  )
}

export default SummaryCard
