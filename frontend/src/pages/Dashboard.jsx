import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  PiggyBank,
  Plus,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import CategorySpendingChart from '../components/CategorySpendingChart'
import IncomeExpenseChart from '../components/IncomeExpenseChart'
import SummaryCard from '../components/SummaryCard'
import TransactionTable from '../components/TransactionTable'
import { calculateSummary } from '../utils/financeSummary'
import { formatINR } from '../utils/formatCurrency'

/**
 * Dashboard page featuring an asymmetric executive bento layout:
 * royal-blue Net Balance spotlight, 3-tile KPI strip, 7/5 chart split,
 * and recent activity stream.
 */
function Dashboard({ transactions }) {
  const { totalBalance, totalIncome, totalExpenses, monthlySavings } =
    calculateSummary(transactions)

  const kpiCards = [
    {
      title: 'Total Income',
      amount: totalIncome,
      subtitle: 'All recorded earnings',
      icon: TrendingUp,
      variant: 'income',
    },
    {
      title: 'Total Expenses',
      amount: totalExpenses,
      subtitle: 'All recorded spending',
      icon: TrendingDown,
      variant: 'expense',
    },
    {
      title: 'Monthly Savings',
      amount: monthlySavings,
      subtitle: 'Net savings this month',
      icon: PiggyBank,
      variant: 'savings',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header strip */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#101A45] sm:text-[28px] dark:text-white">
            Financial Overview
          </h2>
          <p className="mt-1 text-sm text-[#101A45]/70 dark:text-slate-300">
            Track your net balance, cash flow, and category distribution at a glance.
          </p>
        </div>

        <Link
          to="/transactions"
          className="hero-cta-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold text-white sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span>New Transaction</span>
        </Link>
      </div>

      {/* Top Executive Bento: 5-col Balance Spotlight + 7-col KPI Strip */}
      <section
        aria-label="Financial summary"
        className="grid grid-cols-1 gap-5 lg:grid-cols-12"
      >
        <div className="os-enter os-stagger-1 relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#3B82F6] via-[#2563EB] to-[#1D4ED8] p-6 text-white shadow-[0_22px_50px_-14px_rgba(37,99,235,0.52)] lg:col-span-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/15 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 left-6 h-32 w-32 rounded-full bg-[#E7D5FF]/25 blur-2xl"
          />

          <div className="relative z-10 flex h-full flex-col justify-between gap-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-100/90">
                  Total Balance
                </p>
                <p className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {formatINR(totalBalance)}
                </p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/18 backdrop-blur-md">
                <Wallet className="h-5 w-5 text-white" />
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/20 pt-4">
              <span className="rounded-full bg-white/16 px-3 py-1 text-xs font-medium text-blue-50">
                {transactions.length} recorded entries
              </span>
              <Link
                to="/analytics"
                className="inline-flex items-center gap-1 text-xs font-semibold text-white transition-transform hover:translate-x-0.5"
              >
                <span>View insights</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
          {kpiCards.map((card, index) => (
            <SummaryCard
              key={card.title}
              title={card.title}
              amount={card.amount}
              subtitle={card.subtitle}
              icon={card.icon}
              variant={card.variant}
              className={`os-enter os-stagger-${index + 2}`}
            />
          ))}
        </div>
      </section>

      {/* Asymmetric 7 / 5 Chart Canvas */}
      <section
        aria-label="Financial charts"
        className="os-enter os-stagger-5 grid grid-cols-1 gap-5 lg:grid-cols-12"
      >
        <div className="lg:col-span-7">
          <IncomeExpenseChart transactions={transactions} />
        </div>
        <div className="lg:col-span-5">
          <CategorySpendingChart transactions={transactions} />
        </div>
      </section>

      {/* Recent Activity */}
      <div className="os-enter os-stagger-6 space-y-2">
        <TransactionTable
          transactions={transactions}
          title="Recent Activity"
          showFilters={false}
          showActions={false}
          limit={5}
          headerAction={
            <Link
              to="/transactions"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
            >
              <span>All transactions</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        />
      </div>
    </div>
  )
}

export default Dashboard
