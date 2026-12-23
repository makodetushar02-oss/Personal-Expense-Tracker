import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Menu, Moon, Sun } from 'lucide-react'
import NotificationBell from './NotificationBell'
import Sidebar from './Sidebar'

/**
 * Main application shell with responsive sidebar and scrollable content area.
 */
function Layout({
  isLoading = false,
  apiError = '',
  user = null,
  onLogout,
  theme = 'light',
  onToggleTheme,
  notifications = [],
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="relative flex min-h-screen overflow-x-hidden bg-slate-50 text-slate-900 dark:bg-[#090b10] dark:text-slate-100">
      {/* Subtle OS-style ambient glow in dark mode */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 hidden overflow-hidden dark:block"
      >
        <div className="os-orb absolute -left-24 -top-24 h-96 w-96 rounded-full bg-indigo-600/12 blur-3xl" />
        <div className="os-orb absolute right-0 top-1/3 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />
      </div>

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
        onLogout={onLogout}
      />

      <div className="relative z-10 flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8 dark:border-white/8 dark:bg-[#12151e]/85">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base font-semibold text-slate-900 sm:text-lg dark:text-slate-100">
              Personal Expense Tracker
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <NotificationBell notifications={notifications} />
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
            )}
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              INR (₹)
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl space-y-4">
            {apiError && (
              <div
                role="alert"
                className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
              >
                Backend connection notice: {apiError}
              </div>
            )}
            {isLoading ? (
              <div className="os-enter rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-white/8 dark:bg-[#12151e] dark:text-slate-400">
                Loading transactions...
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
