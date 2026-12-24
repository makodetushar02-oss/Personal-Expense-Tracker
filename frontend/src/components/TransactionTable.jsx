import { useState } from 'react'
import { Pencil, ReceiptText, Search, Trash2 } from 'lucide-react'
import { ALL_CATEGORIES } from '../data/categories'
import { formatINR } from '../utils/formatCurrency'

/**
 * Reusable transaction ledger table with search, category/date filters,
 * pastel category badges, and edit/delete actions.
 */
function TransactionTable({
  transactions,
  title = 'Transactions',
  showFilters = true,
  showActions = true,
  limit = null,
  headerAction = null,
  onEdit,
  onDelete,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedDate, setSelectedDate] = useState('')

  const sortedTransactions = [...transactions].sort((a, b) =>
    b.date.localeCompare(a.date)
  )

  const filteredTransactions = showFilters
    ? sortedTransactions.filter((tx) => {
        const query = searchQuery.trim().toLowerCase()
        const matchesSearch =
          !query ||
          tx.title.toLowerCase().includes(query) ||
          (tx.description && tx.description.toLowerCase().includes(query))
        const matchesCategory =
          selectedCategory === 'All' || tx.category === selectedCategory
        const matchesDate = !selectedDate || tx.date === selectedDate

        return matchesSearch && matchesCategory && matchesDate
      })
    : sortedTransactions

  const visibleTransactions = limit
    ? filteredTransactions.slice(0, limit)
    : filteredTransactions

  const hasActiveFilters =
    Boolean(searchQuery) || selectedCategory !== 'All' || Boolean(selectedDate)

  function clearFilters() {
    setSearchQuery('')
    setSelectedCategory('All')
    setSelectedDate('')
  }

  return (
    <div className="fintech-card overflow-hidden rounded-[24px] border">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 px-6 py-4 dark:border-white/10">
        <div className="flex items-center gap-2.5">
          <h3 className="text-lg font-bold tracking-tight text-[#101A45] dark:text-white">
            {title}
          </h3>
          <span className="rounded-full bg-[#DCEBFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300">
            {visibleTransactions.length} of {transactions.length}
          </span>
        </div>

        {headerAction}
      </div>

      {showFilters && (
        <div className="grid grid-cols-1 gap-3 border-b border-slate-200/70 bg-slate-50/60 px-6 py-4 sm:grid-cols-4 dark:border-white/10 dark:bg-white/3">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title or note..."
              aria-label="Search transactions"
              className="fintech-input w-full rounded-xl border py-2 pl-10 pr-3 text-sm placeholder:text-slate-400"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by category"
            className="fintech-input w-full rounded-xl border px-3 py-2 text-sm"
          >
            <option value="All">All Categories</option>
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              aria-label="Filter by date"
              className="fintech-input w-full rounded-xl border px-3 py-2 text-sm"
            />
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="shrink-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#2563EB] hover:bg-blue-50 dark:border-white/12 dark:bg-white/5 dark:text-blue-400"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}

      {visibleTransactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DCEBFF] text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300">
            <ReceiptText className="h-5 w-5" />
          </span>
          <p className="text-sm font-semibold text-[#101A45] dark:text-white">
            No matching transactions
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {hasActiveFilters
              ? 'Try clearing your active search or filters.'
              : 'Add your first income or expense entry to get started.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/70 bg-slate-50/50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-white/3 dark:text-slate-400">
              <tr>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Title</th>
                <th className="px-6 py-3">Category</th>
                <th className="px-6 py-3 text-right">Amount</th>
                {showActions && (
                  <th className="px-6 py-3 text-right">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/90 dark:divide-white/6">
              {visibleTransactions.map((tx) => (
                <tr
                  key={tx.id}
                  className="transition-colors hover:bg-blue-50/40 dark:hover:bg-white/4"
                >
                  <td className="whitespace-nowrap px-6 py-3.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {tx.date}
                  </td>
                  <td className="px-6 py-3.5">
                    <p className="font-semibold text-[#101A45] dark:text-white">
                      {tx.title}
                    </p>
                    {tx.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {tx.description}
                      </p>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-6 py-3.5">
                    <span className="inline-flex rounded-full bg-[#E7D5FF]/70 px-2.5 py-0.5 text-xs font-semibold text-[#101A45] dark:bg-indigo-500/20 dark:text-indigo-200">
                      {tx.category}
                    </span>
                  </td>
                  <td
                    className={`whitespace-nowrap px-6 py-3.5 text-right font-bold ${
                      tx.type === 'income'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatINR(tx.amount)}
                  </td>
                  {showActions && (
                    <td className="whitespace-nowrap px-6 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(tx)}
                          className="rounded-xl p-1.5 text-slate-500 transition-colors hover:bg-[#DCEBFF] hover:text-[#2563EB] dark:text-slate-400 dark:hover:bg-blue-500/20 dark:hover:text-blue-300"
                          aria-label={`Edit ${tx.title}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(tx.id)}
                          className="rounded-xl p-1.5 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                          aria-label={`Delete ${tx.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default TransactionTable
