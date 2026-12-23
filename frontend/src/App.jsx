import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import PlaceholderPage from './pages/PlaceholderPage'
import Transactions from './pages/Transactions'
import {
  createTransaction,
  deleteTransaction,
  fetchTransactions,
  updateTransaction,
} from './utils/api'

function App() {
  const [transactions, setTransactions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [apiError, setApiError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadTransactions() {
      try {
        setIsLoading(true)
        const data = await fetchTransactions()
        if (isMounted) {
          setTransactions(data)
          setApiError('')
        }
      } catch (err) {
        if (isMounted) {
          setApiError(
            err.message || 'Could not load transactions from the backend.'
          )
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadTransactions()
    return () => {
      isMounted = false
    }
  }, [])

  async function handleAddTransaction(newTransaction) {
    const saved = await createTransaction(newTransaction)
    setTransactions((prev) => [saved, ...prev])
    setApiError('')
  }

  async function handleUpdateTransaction(updatedTransaction) {
    const saved = await updateTransaction(
      updatedTransaction.id,
      updatedTransaction
    )
    setTransactions((prev) =>
      prev.map((tx) => (tx.id === saved.id ? saved : tx))
    )
    setApiError('')
  }

  async function handleDeleteTransaction(id) {
    try {
      await deleteTransaction(id)
      setTransactions((prev) => prev.filter((tx) => tx.id !== id))
      setApiError('')
    } catch (err) {
      setApiError(err.message || 'Failed to delete transaction.')
    }
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          element={<Layout isLoading={isLoading} apiError={apiError} />}
        >
          <Route
            path="/"
            element={<Dashboard transactions={transactions} />}
          />
          <Route
            path="/transactions"
            element={
              <Transactions
                transactions={transactions}
                onAddTransaction={handleAddTransaction}
                onUpdateTransaction={handleUpdateTransaction}
                onDeleteTransaction={handleDeleteTransaction}
              />
            }
          />
          <Route
            path="/analytics"
            element={
              <PlaceholderPage
                title="Analytics"
                description="Daily, weekly, monthly, yearly, and category-wise spending insights."
              />
            }
          />
          <Route
            path="/budgets"
            element={
              <PlaceholderPage
                title="Budgets"
                description="Set monthly and category budgets and track utilization."
              />
            }
          />
          <Route
            path="/settings"
            element={
              <PlaceholderPage
                title="Settings"
                description="Currency (INR), profile, and theme preferences."
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
