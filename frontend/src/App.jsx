import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Analytics from './pages/Analytics'
import AuthPage from './pages/AuthPage'
import Budgets from './pages/Budgets'
import Dashboard from './pages/Dashboard'
import Recurring from './pages/Recurring'
import Settings from './pages/Settings'
import Transactions from './pages/Transactions'
import {
  clearAuthToken,
  createTransaction,
  deleteTransaction,
  fetchBudgets,
  fetchCurrentUser,
  fetchRecurringTransactions,
  fetchTransactions,
  getAuthToken,
  setAuthToken,
  updateTransaction,
} from './utils/api'
import { calculateBudgetUtilization } from './utils/budgetCalculations'

function App() {
  const [user, setUser] = useState(null)
  const [isCheckingAuth, setIsCheckingAuth] = useState(() =>
    Boolean(getAuthToken())
  )
  const [transactions, setTransactions] = useState([])
  const [budgets, setBudgets] = useState([])
  const [recurringRules, setRecurringRules] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [apiError, setApiError] = useState('')
  const [theme, setTheme] = useState(
    () => localStorage.getItem('expense_tracker_theme') || 'light'
  )
  const [currentMonth] = useState(() => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  })
  const [todayDate] = useState(() => new Date().toISOString().slice(0, 10))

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
    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, '0')}`

    async function loadAppData() {
      try {
        setIsLoading(true)
        const [txResult, budgetResult, recurringResult] =
          await Promise.allSettled([
            fetchTransactions(),
            fetchBudgets(currentMonth),
            fetchRecurringTransactions(),
          ])

        if (!isMounted) return

        if (txResult.status === 'fulfilled') {
          setTransactions(txResult.value)
          setApiError('')
        } else {
          setApiError(
            txResult.reason?.message ||
              'Could not load transactions from the backend.'
          )
        }

        if (budgetResult.status === 'fulfilled') {
          setBudgets(budgetResult.value)
        }
        if (recurringResult.status === 'fulfilled') {
          setRecurringRules(recurringResult.value)
        }
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    loadAppData()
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
    setBudgets([])
    setRecurringRules([])
    setApiError('')
  }

  function handleRecurringTransactionsCreated(createdList) {
    setTransactions((prev) => [...createdList, ...prev])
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

  const budgetNotifications = calculateBudgetUtilization(
    budgets,
    transactions,
    currentMonth
  )
    .filter((b) => b.status === 'warning' || b.status === 'exceeded')
    .map((b) => ({
      id: `budget-${b.id}`,
      kind: 'budget',
      severity: b.status,
      title:
        b.status === 'exceeded'
          ? `${b.category} budget exceeded`
          : `${b.category} budget near limit`,
      message: `${b.percentage}% used for ${currentMonth}`,
      to: '/budgets',
    }))

  const recurringNotifications = recurringRules
    .filter((r) => r.isActive && r.nextRunDate <= todayDate)
    .map((r) => ({
      id: `recurring-${r.id}`,
      kind: 'recurring',
      severity: 'info',
      title: `Recurring due: ${r.title}`,
      message: `Scheduled for ${r.nextRunDate} (${r.frequency})`,
      to: '/recurring',
    }))

  const notifications = [...budgetNotifications, ...recurringNotifications]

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
                notifications={notifications}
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
            path="/recurring"
            element={
              <Recurring
                rules={recurringRules}
                setRules={setRecurringRules}
                onTransactionsCreated={handleRecurringTransactionsCreated}
              />
            }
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
