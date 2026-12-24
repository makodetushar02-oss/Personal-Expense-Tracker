import { useState } from 'react'
import { Download } from 'lucide-react'
import TransactionForm from '../components/TransactionForm'
import TransactionTable from '../components/TransactionTable'
import { exportTransactionsToCsv } from '../utils/exportCsv'

/**
 * Transactions page structured as a split ledger workspace:
 * sticky quick-entry rail on the left and searchable ledger stream on the right.
 */
function Transactions({
  transactions,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
}) {
  const [editingTransaction, setEditingTransaction] = useState(null)

  async function handleUpdate(updatedTx) {
    await onUpdateTransaction(updatedTx)
    setEditingTransaction(null)
  }

  async function handleDelete(id) {
    if (editingTransaction?.id === id) {
      setEditingTransaction(null)
    }
    await onDeleteTransaction(id)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#101A45] sm:text-[28px] dark:text-white">
            Transactions Ledger
          </h2>
          <p className="mt-1 text-sm text-[#101A45]/70 dark:text-slate-300">
            Record new entries alongside your live searchable transaction stream.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="rounded-full border border-white/80 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-[#101A45] shadow-2xs dark:border-white/12 dark:bg-white/8 dark:text-slate-200">
            {transactions.length} recorded
          </span>
          <button
            type="button"
            disabled={transactions.length === 0}
            onClick={() => exportTransactionsToCsv(transactions)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/85 bg-white/95 px-4 py-1.5 text-xs font-semibold text-[#2563EB] shadow-xs transition-all hover:-translate-y-0.5 hover:bg-white disabled:opacity-50 dark:border-white/15 dark:bg-slate-900/90 dark:text-blue-400"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        <div className="xl:sticky xl:top-24 xl:col-span-4">
          <TransactionForm
            key={editingTransaction?.id || 'new'}
            onAddTransaction={onAddTransaction}
            editingTransaction={editingTransaction}
            onUpdateTransaction={handleUpdate}
            onCancelEdit={() => setEditingTransaction(null)}
          />
        </div>

        <div className="xl:col-span-8">
          <TransactionTable
            transactions={transactions}
            title="All Transactions"
            onEdit={(tx) => setEditingTransaction(tx)}
            onDelete={handleDelete}
          />
        </div>
      </div>
    </div>
  )
}

export default Transactions
