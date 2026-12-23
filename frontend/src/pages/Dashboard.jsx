import { PiggyBank, TrendingDown, TrendingUp, Wallet } from 'lucide-react'
import CategorySpendingChart from '../components/CategorySpendingChart'
import IncomeExpenseChart from '../components/IncomeExpenseChart'
import SummaryCard from '../components/SummaryCard'
import TransactionTable from '../components/TransactionTable'
import { calculateSummary } from '../utils/financeSummary'

/**
 * Dashboard page displaying financial summary cards, visualizations,
 * and recent transactions.
 */
function Dashboard({ transactions }) {
  const { totalBalance, totalIncome, totalExpenses, monthlySavings } =
    calculateSummary(transactions)

  const cards = [
    {
      title: 'Total Balance',
      amount: totalBalance,
      subtitle: 'Income minus total expenses',
      icon: Wallet,
      variant: 'balance',
    },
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
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
        <p className="mt-1 text-sm text-slate-600">
          Overview of your balance, income, expenses, and monthly savings.
        </p>
      </div>

      <section
        aria-label="Financial summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {cards.map((card, index) => (
          <SummaryCard
            key={card.title}
            title={card.title}
            amount={card.amount}
            subtitle={card.subtitle}
            icon={card.icon}
            variant={card.variant}
            className={`os-enter os-stagger-${index + 1}`}
          />
        ))}
      </section>

      <section
        aria-label="Financial charts"
        className="os-enter os-stagger-5 grid grid-cols-1 gap-6 lg:grid-cols-2"
      >
        <IncomeExpenseChart transactions={transactions} />
        <CategorySpendingChart transactions={transactions} />
      </section>

      <div className="os-enter os-stagger-6">
        <TransactionTable
          transactions={transactions}
          title="Recent Transactions"
          showFilters={false}
          showActions={false}
          limit={5}
        />
      </div>
    </div>
  )
}

export default Dashboard
