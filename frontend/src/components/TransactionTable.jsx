import { useState } from 'react'
import { Pencil, Search, Trash2 } from 'lucide-react'
import { ALL_CATEGORIES } from '../data/categories'
import { formatINR } from '../utils/formatCurrency'

/**
 * Reusable transaction table with optional search, category/date filters,
 * and edit/delete actions.
 */
function TransactionTable({
  transactions,
  title = 'Transactions',
  showFilters = true,
  showActions = true,
  limit = null,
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
    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
        <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
        <span className="text-xs font-medium text-slate-500">
          Showing {visibleTransactions.length} of {transactions.length}
        </span>
      </div>

      {showFilters && (
        <div className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50/70 px-6 py-4 sm:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title or description..."
              aria-label="Search transactions"
              className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by category"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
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
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="shrink-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}

      {visibleTransactions.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-500">
          No matching transactions found.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3 font-semibold">Date</th>
                <th className="px-6 py-3 font-semibold">Title</th>
                <th className="px-6 py-3 font-semibold">Category</th>
                <th className="px-6 py-3 font-semibold text-right">Amount</th>
                {showActions && (
                  <th className="px-6 py-3 font-semibold text-right">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-6 py-3.5 text-slate-600">
                    {tx.date}
                  </td>
                  <td className="px-6 py-3.5">
                    <p className="font-medium text-slate-900">{tx.title}</p>
                    {tx.description && (
                      <p className="text-xs text-slate-500">{tx.description}</p>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-6 py-3.5">
                    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      {tx.category}
                    </span>
                  </td>
                  <td
                    className={`whitespace-nowrap px-6 py-3.5 text-right font-semibold ${
                      tx.type === 'income'
                        ? 'text-emerald-600'
                        : 'text-rose-600'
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
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                          aria-label={`Edit ${tx.title}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(tx.id)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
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
