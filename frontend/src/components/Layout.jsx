import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Menu, Moon, Sparkles, Sun } from 'lucide-react'
import LoadingHud from './LoadingHud'
import NotificationBell from './NotificationBell'
import Sidebar from './Sidebar'

const PAGE_TITLES = {
  '/': 'Overview',
  '/transactions': 'Transactions',
  '/analytics': 'Analytics',
  '/budgets': 'Budgets',
  '/recurring': 'Recurring',
  '/settings': 'Settings',
}

/**
 * Main application shell with pastel-fintech canvas, frosted sidebar,
 * dynamic page header, pill theme toggle, and scrollable content area.
 */
function Layout({
  isLoading = false,
  apiError = '',
  user = null,
  isDemoMode = false,
  onLogout,
  theme = 'light',
  onToggleTheme,
  notifications = [],
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const isDark = theme === 'dark'
  const pageTitle = PAGE_TITLES[location.pathname] || 'ExpenseTracker'

  function handleThemeSwitch(targetTheme) {
    if (onToggleTheme && targetTheme !== theme) {
      onToggleTheme()
    }
  }

  return (
    <div className="hero-pastel-bg relative flex min-h-screen overflow-x-hidden text-[#101A45] transition-colors duration-300 dark:text-slate-100">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
        onLogout={onLogout}
      />

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/75 bg-white/70 px-4 backdrop-blur-xl sm:px-6 lg:px-8 dark:border-white/10 dark:bg-[#101528]/80">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl p-2 text-[#101A45] hover:bg-white/80 lg:hidden dark:text-slate-200 dark:hover:bg-white/10"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2.5">
              <h1 className="text-base font-bold tracking-tight text-[#101A45] sm:text-lg dark:text-white">
                {pageTitle}
              </h1>
              <span className="hidden rounded-full border border-blue-200/80 bg-[#DCEBFF]/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB] sm:inline-flex dark:border-blue-400/20 dark:bg-blue-500/15 dark:text-blue-300">
                INR (₹)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <NotificationBell notifications={notifications} />

            {onToggleTheme && (
              <div
                role="group"
                aria-label="Theme toggle"
                className="flex items-center gap-0.5 rounded-full border border-white/85 bg-white/90 p-1 shadow-[0_6px_16px_-4px_rgba(16,26,69,0.12)] dark:border-white/15 dark:bg-slate-900/85"
              >
                <button
                  type="button"
                  onClick={() => handleThemeSwitch('light')}
                  aria-label="Switch to light theme"
                  aria-pressed={!isDark}
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition-all duration-200 ${
                    !isDark
                      ? 'bg-[#E8F0FE] text-[#2563EB] shadow-2xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleThemeSwitch('dark')}
                  aria-label="Switch to dark theme"
                  aria-pressed={isDark}
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition-all duration-200 ${
                    isDark
                      ? 'bg-[#2563EB] text-white shadow-2xs'
                      : 'text-[#101A45]/75 hover:text-[#101A45]'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl space-y-5">
            {isDemoMode && (
              <div
                role="status"
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200/80 bg-white/80 px-4 py-2.5 text-xs text-[#101A45] shadow-2xs backdrop-blur-md dark:border-blue-400/20 dark:bg-[#121629]/85 dark:text-slate-200"
              >
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#DCEBFF] text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300">
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                  <span>
                    <strong className="font-semibold">Demo Mode:</strong>{' '}
                    Exploring with local sample data. Changes are temporary and not saved to a backend.
                  </span>
                </div>
                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="rounded-full border border-blue-200 bg-[#DCEBFF]/80 px-3 py-1 text-[11px] font-semibold text-[#2563EB] transition-colors hover:bg-[#DCEBFF] dark:border-blue-400/25 dark:bg-blue-500/15 dark:text-blue-300"
                  >
                    Exit Demo
                  </button>
                )}
              </div>
            )}
            {apiError && (
              <div
                role="alert"
                className="rounded-2xl border border-amber-200 bg-amber-50/95 px-4 py-3 text-sm text-amber-800 shadow-xs backdrop-blur-md dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300"
              >
                Backend connection notice: {apiError}
              </div>
            )}
            {isLoading ? (
              <div className="os-enter">
                <LoadingHud
                  variant="panel"
                  label="LOADING"
                  fileTag="[ LEDGER_08 ]"
                  codeTag="SYNC-2K26"
                  statusText="LOADING TRANSACTIONS..."
                />
              </div>
            ) : (
              <div key={location.pathname} className="os-enter">
                <Outlet />
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

export default Layout
