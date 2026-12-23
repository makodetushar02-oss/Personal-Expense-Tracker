import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Analytics from './pages/Analytics'
import AuthPage from './pages/AuthPage'
import Budgets from './pages/Budgets'
import Dashboard from './pages/Dashboard'
import Settings from './pages/Settings'
import Transactions from './pages/Transactions'
import {
  clearAuthToken,
  createTransaction,
  deleteTransaction,
  fetchCurrentUser,
  fetchTransactions,
  getAuthToken,
  setAuthToken,
  updateTransaction,
} from './utils/api'

function App() {
  const [user, setUser] = useState(null)
  const [isCheckingAuth, setIsCheckingAuth] = useState(() =>
    Boolean(getAuthToken())
  )
  const [transactions, setTransactions] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [apiError, setApiError] = useState('')
  const [theme, setTheme] = useState(
    () => localStorage.getItem('expense_tracker_theme') || 'light'
  )

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('expense_tracker_theme', theme)
  }, [theme])

  function handleToggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  useEffect(() => {
    const token = getAuthToken()
    if (!token) return

    let isMounted = true
    async function restoreSession() {
      try {
        const { user: currentUser } = await fetchCurrentUser()
        if (isMounted) setUser(currentUser)
      } catch {
        clearAuthToken()
      } finally {
        if (isMounted) setIsCheckingAuth(false)
      }
    }

    restoreSession()
    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    if (!user) return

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
        if (isMounted) setIsLoading(false)
      }
    }

    loadTransactions()
    return () => {
      isMounted = false
    }
  }, [user])

  function handleAuthSuccess({ token, user: loggedInUser }) {
    setAuthToken(token)
    setUser(loggedInUser)
    setApiError('')
  }

  function handleLogout() {
    clearAuthToken()
    setUser(null)
    setTransactions([])
    setApiError('')
  }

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

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Checking session...
      </div>
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/auth"
          element={
            user ? (
              <Navigate to="/" replace />
            ) : (
              <AuthPage onAuthSuccess={handleAuthSuccess} />
            )
          }
        />

        <Route
          element={
            user ? (
              <Layout
                isLoading={isLoading}
                apiError={apiError}
                user={user}
                onLogout={handleLogout}
                theme={theme}
                onToggleTheme={handleToggleTheme}
              />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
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
            element={<Analytics transactions={transactions} />}
          />
          <Route
            path="/budgets"
            element={<Budgets transactions={transactions} />}
          />
          <Route
            path="/settings"
            element={
              <Settings
                user={user}
                theme={theme}
                onToggleTheme={handleToggleTheme}
                transactions={transactions}
              />
            }
          />
        </Route>

        <Route
          path="*"
          element={<Navigate to={user ? '/' : '/auth'} replace />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
