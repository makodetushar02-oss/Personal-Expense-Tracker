import { formatINR } from '../utils/formatCurrency'

const VARIANT_STYLES = {
  balance: {
    badge: 'bg-[#DCEBFF] text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300',
    value: 'text-[#101A45] dark:text-white',
    stroke: '#2563eb',
    sparkPath: 'M2 22 L18 19 L34 21 L50 14 L66 16 L82 9 L98 11 L118 4',
  },
  income: {
    badge: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300',
    value: 'text-[#101A45] dark:text-white',
    stroke: '#10b981',
    sparkPath: 'M2 23 L20 20 L36 16 L52 18 L68 11 L86 13 L102 6 L118 5',
  },
  expense: {
    badge: 'bg-[#F6D8F1] text-rose-600 dark:bg-rose-500/15 dark:text-rose-300',
    value: 'text-[#101A45] dark:text-white',
    stroke: '#f43f5e',
    sparkPath: 'M2 20 L18 18 L34 22 L50 12 L68 8 L86 15 L102 17 L118 19',
  },
  savings: {
    badge: 'bg-[#E7D5FF] text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300',
    value: 'text-[#2563EB] dark:text-blue-300',
    stroke: '#6366f1',
    sparkPath: 'M2 22 L18 17 L34 19 L52 13 L68 7 L86 12 L102 9 L118 4',
  },
}

/**
 * Reusable KPI summary card styled with the pastel-fintech surface system.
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
      className={`os-card fintech-card flex flex-col justify-between rounded-[24px] border p-5 ${className}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p className={`mt-2 text-xl font-extrabold tracking-tight sm:text-2xl ${styles.value}`}>
            {formatINR(amount)}
          </p>
        </div>

        <div className={`rounded-2xl p-2.5 ${styles.badge}`}>
          <Icon className="h-4.5 w-4.5" />
        </div>
      </div>

      <div className="mt-4 flex items-end justify-between gap-2">
        {subtitle ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
        ) : (
          <span />
        )}
        <svg
          viewBox="0 0 120 26"
          className="h-5 w-16 shrink-0 opacity-85"
          aria-hidden="true"
        >
          <path
            d={styles.sparkPath}
            fill="none"
            stroke={styles.stroke}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  )
}

export default SummaryCard
