import { useCallback, useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import LoadingHud from './components/LoadingHud'
import ProtectedRoute from './components/ProtectedRoute'
import {
  createDemoBudgets,
  createDemoRecurringRules,
  createDemoTransactions,
} from './config/demoMode'
import { useAuth } from './hooks/useAuth'
import Analytics from './pages/Analytics'
import AuthPage from './pages/AuthPage'
import Budgets from './pages/Budgets'
import Dashboard from './pages/Dashboard'
import Recurring from './pages/Recurring'
import Settings from './pages/Settings'
import Transactions from './pages/Transactions'
import {
  createTransaction,
  deleteTransaction,
  fetchBudgets,
  fetchRecurringTransactions,
  fetchTransactions,
  updateTransaction,
} from './services/api'
import { calculateBudgetUtilization } from './utils/budgetCalculations'
import { getLocalDateString, getLocalMonthString } from './utils/dateUtils'

function App() {
  const {
    user,
    isDemoMode,
    isCheckingAuth,
    applyAuthSession,
    enterDemoMode,
    logout,
    logoutAll,
  } = useAuth()
  const [transactions, setTransactions] = useState([])
  const [budgets, setBudgets] = useState([])
  const [recurringRules, setRecurringRules] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [apiError, setApiError] = useState('')
  const [theme, setTheme] = useState(
    () => localStorage.getItem('expense_tracker_theme') || 'light'
  )
  const [currentMonth] = useState(() => getLocalMonthString())
  const [todayDate] = useState(() => getLocalDateString())

  const handleBudgetsChange = useCallback(
    (month, list) => {
      if (month === currentMonth) setBudgets(list)
    },
    [currentMonth]
  )

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    localStorage.setItem('expense_tracker_theme', theme)
  }, [theme])

  function handleToggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  useEffect(() => {
    if (!user) return

    let isMounted = true
    const activeMonth = getLocalMonthString()

    async function loadAppData() {
      if (user.isDemo) {
        await Promise.resolve()
        if (!isMounted) return
        setTransactions(createDemoTransactions())
        setBudgets(createDemoBudgets(activeMonth))
        setRecurringRules(createDemoRecurringRules())
        setApiError('')
        setIsLoading(false)
        return
      }
      try {
        setIsLoading(true)
        const [txResult, budgetResult, recurringResult] =
          await Promise.allSettled([
            fetchTransactions(),
            fetchBudgets(activeMonth),
            fetchRecurringTransactions(),
          ])

        if (!isMounted) return

        if (txResult.status === 'fulfilled') {
          setTransactions(txResult.value)
          setApiError('')
        } else {
          setApiError(
            txResult.reason?.message ||
              'Unable to reach backend API. Check that Express and PostgreSQL are running.'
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

  function handleEnterDemo() {
    setTransactions(createDemoTransactions())
    setBudgets(createDemoBudgets(currentMonth))
    setRecurringRules(createDemoRecurringRules())
    setApiError('')
    setIsLoading(false)
    enterDemoMode()
  }

  function handleAuthSuccess(session) {
    setTransactions([])
    setBudgets([])
    setRecurringRules([])
    applyAuthSession(session)
    setApiError('')
  }

  async function handleLogout() {
    try {
      await logout()
      setTransactions([])
      setBudgets([])
      setRecurringRules([])
      setApiError('')
    } catch (error) {
      setApiError(error.message || 'Could not end the server session.')
    }
  }

  async function handleLogoutAll() {
    try {
      await logoutAll()
      setTransactions([])
      setBudgets([])
      setRecurringRules([])
      setApiError('')
    } catch (error) {
      setApiError(error.message || 'Could not revoke all sessions.')
    }
  }

  function handleRecurringTransactionsCreated(createdList) {
    setTransactions((prev) => [...createdList, ...prev])
  }

  async function handleAddTransaction(newTransaction) {
    if (isDemoMode) {
      const saved = {
        ...newTransaction,
        id: `demo-tx-${Date.now()}`,
      }
      setTransactions((prev) => [saved, ...prev])
      setApiError('')
      return
    }
    const saved = await createTransaction(newTransaction)
    setTransactions((prev) => [saved, ...prev])
    setApiError('')
  }

  async function handleUpdateTransaction(updatedTransaction) {
    if (isDemoMode) {
      setTransactions((prev) =>
        prev.map((tx) =>
          tx.id === updatedTransaction.id ? updatedTransaction : tx
        )
      )
      setApiError('')
      return
    }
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
    if (isDemoMode) {
      setTransactions((prev) => prev.filter((tx) => tx.id !== id))
      setApiError('')
      return
    }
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
      <LoadingHud
        variant="fullscreen"
        label="LOADING"
        fileTag="[ SESSION_01 ]"
        codeTag="PET-2K26"
        statusText="CHECKING SESSION..."
      />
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
              <AuthPage
                onAuthSuccess={handleAuthSuccess}
                onEnterDemo={handleEnterDemo}
                theme={theme}
                onToggleTheme={handleToggleTheme}
              />
            )
          }
        />

        <Route
          element={
            <ProtectedRoute>
              <Layout
                isLoading={isLoading}
                apiError={apiError}
                user={user}
                isDemoMode={isDemoMode}
                onLogout={handleLogout}
                theme={theme}
                onToggleTheme={handleToggleTheme}
                notifications={notifications}
              />
            </ProtectedRoute>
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
            element={
              <Budgets
                transactions={transactions}
                onBudgetsChange={handleBudgetsChange}
                isDemoMode={isDemoMode}
              />
            }
          />
          <Route
            path="/recurring"
            element={
              <Recurring
                rules={recurringRules}
                setRules={setRecurringRules}
                onTransactionsCreated={handleRecurringTransactionsCreated}
                isDemoMode={isDemoMode}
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
                onLogoutAll={handleLogoutAll}
                isDemoMode={isDemoMode}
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
