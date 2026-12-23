import { useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { SAMPLE_TRANSACTIONS } from './data/sampleTransactions'
import Dashboard from './pages/Dashboard'
import PlaceholderPage from './pages/PlaceholderPage'
import Transactions from './pages/Transactions'

function App() {
  const [transactions, setTransactions] = useState(SAMPLE_TRANSACTIONS)

  function handleAddTransaction(newTransaction) {
    setTransactions((prev) => [newTransaction, ...prev])
  }

  function handleUpdateTransaction(updatedTransaction) {
    setTransactions((prev) =>
      prev.map((tx) =>
        tx.id === updatedTransaction.id ? updatedTransaction : tx
      )
    )
  }

  function handleDeleteTransaction(id) {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id))
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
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
