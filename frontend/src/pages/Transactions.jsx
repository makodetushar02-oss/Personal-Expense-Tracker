import { useState } from 'react'
import { Download } from 'lucide-react'
import TransactionForm from '../components/TransactionForm'
import TransactionTable from '../components/TransactionTable'
import { exportTransactionsToCsv } from '../utils/exportCsv'

/**
 * Transactions page for adding, editing, deleting, filtering, and
 * searching daily income and expense records.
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Transactions</h2>
          <p className="mt-1 text-sm text-slate-600">
            Add, edit, filter, and search your daily income and expenses.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            {transactions.length} recorded
          </span>
          <button
            type="button"
            disabled={transactions.length === 0}
            onClick={() => exportTransactionsToCsv(transactions)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <TransactionForm
        key={editingTransaction?.id || 'new'}
        onAddTransaction={onAddTransaction}
        editingTransaction={editingTransaction}
        onUpdateTransaction={handleUpdate}
        onCancelEdit={() => setEditingTransaction(null)}
      />

      <TransactionTable
        transactions={transactions}
        title="All Transactions"
        onEdit={(tx) => setEditingTransaction(tx)}
        onDelete={handleDelete}
      />
    </div>
  )
}

export default Transactions
