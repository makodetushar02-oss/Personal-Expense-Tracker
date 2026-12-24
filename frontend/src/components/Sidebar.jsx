import { NavLink } from 'react-router-dom'
import {
  ArrowLeftRight,
  BarChart3,
  LayoutDashboard,
  LogOut,
  Repeat,
  Settings,
  Wallet,
  X,
} from 'lucide-react'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/budgets', label: 'Budgets', icon: Wallet },
  { to: '/recurring', label: 'Recurring', icon: Repeat },
  { to: '/settings', label: 'Settings', icon: Settings },
]

/**
 * Responsive sidebar navigation matching the ExpenseTracker pastel-blue fintech identity.
 */
function Sidebar({ isOpen, onClose, user, onLogout }) {
  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'U'

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-[#101A45]/30 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-white/75 bg-white/80 backdrop-blur-xl transition-transform duration-200 lg:static lg:translate-x-0 dark:border-white/10 dark:bg-[#101528]/88 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200/70 px-6 dark:border-white/10">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#3B82F6] via-[#2563EB] to-[#1D4ED8] shadow-[0_8px_18px_-4px_rgba(37,99,235,0.45)]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4.5 w-4.5 text-white"
                aria-hidden="true"
              >
                <rect
                  x="3"
                  y="6"
                  width="18"
                  height="13"
                  rx="3.2"
                  fill="currentColor"
                  fillOpacity="0.24"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path
                  d="M15 11.2H21V14.2H15C14.17 14.2 13.5 13.53 13.5 12.7C13.5 11.87 14.17 11.2 15 11.2Z"
                  fill="currentColor"
                />
                <path
                  d="M5.5 6L15.8 3.6C16.75 3.38 17.65 4.1 17.65 5.08V6"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <div>
              <p className="text-base font-bold tracking-tight text-[#101A45] leading-tight dark:text-white">
                ExpenseTracker
              </p>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Personal Finance
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-white/10"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 p-4" aria-label="Main navigation">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all duration-150 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#3B82F6] via-[#2563EB] to-[#1D4ED8] font-semibold text-white shadow-[0_10px_22px_-8px_rgba(37,99,235,0.55)]'
                    : 'font-medium text-[#101A45]/75 hover:bg-white/75 hover:text-[#2563EB] dark:text-slate-300 dark:hover:bg-white/8 dark:hover:text-blue-400'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-200/70 p-4 space-y-2.5 dark:border-white/10">
          {user && (
            <div className="flex items-center gap-3 rounded-2xl border border-white/80 bg-white/75 px-3 py-2.5 shadow-2xs dark:border-white/10 dark:bg-white/5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#DCEBFF] to-[#E7D5FF] text-sm font-bold text-[#2563EB] dark:from-blue-500/25 dark:to-purple-500/25 dark:text-blue-300">
                {initial}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#101A45] dark:text-white">
                  {user.name}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {user.email}
                </p>
              </div>
            </div>
          )}

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200/70 bg-rose-50/70 px-3.5 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100/80 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </aside>
    </>
  )
}

export default Sidebar
