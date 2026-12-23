import { useState } from 'react'
import { Download, KeyRound, LogOut, Moon, Sun, User } from 'lucide-react'
import { changePassword } from '../services/auth.service'
import { exportTransactionsToCsv } from '../utils/exportCsv'

/**
 * Settings page for currency info (INR), user profile, theme preference,
 * security/session controls, and CSV data export.
 */
function Settings({ user, theme, onToggleTheme, transactions, onLogoutAll }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [pwError, setPwError] = useState('')
  const [pwSuccess, setPwSuccess] = useState('')
  const [isUpdatingPw, setIsUpdatingPw] = useState(false)

  async function handleChangePassword(e) {
    e.preventDefault()
    setPwError('')
    setPwSuccess('')

    if (!currentPassword || newPassword.length < 8) {
      setPwError(
        'Enter your current password and a new password of at least 8 characters.'
      )
      return
    }

    try {
      setIsUpdatingPw(true)
      const res = await changePassword({ currentPassword, newPassword })
      setCurrentPassword('')
      setNewPassword('')
      setPwSuccess(res.message || 'Password updated successfully.')
    } catch (err) {
      setPwError(err.message || 'Failed to update password.')
    } finally {
      setIsUpdatingPw(false)
    }
  }
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Settings
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Currency (INR), profile details, theme preference, and data export.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                Profile & Currency
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Account information
              </p>
            </div>
          </div>

          <dl className="space-y-2 text-sm">
            <div className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
              <dt className="text-slate-500 dark:text-slate-400">Name</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100">
                {user?.name}
              </dd>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
              <dt className="text-slate-500 dark:text-slate-400">Email</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100">
                {user?.email}
              </dd>
            </div>
            <div className="flex justify-between pt-1">
              <dt className="text-slate-500 dark:text-slate-400">Currency</dt>
              <dd className="font-semibold text-emerald-600 dark:text-emerald-400">
                INR (₹)
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-5">
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">
              Preferences & Data
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Customize appearance or export your records
            </p>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Appearance Theme
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Current: {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4" />
                  <span>Switch to Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" />
                  <span>Switch to Dark</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Export Transactions
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Download {transactions.length} records as CSV
              </p>
            </div>
            <button
              type="button"
              disabled={transactions.length === 0}
              onClick={() => exportTransactionsToCsv(transactions)}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4 md:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                  Security & Active Sessions
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Change your password or revoke all signed-in devices
                </p>
              </div>
            </div>

            {onLogoutAll && (
              <button
                type="button"
                onClick={onLogoutAll}
                className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out All Devices</span>
              </button>
            )}
          </div>

          {pwError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700"
            >
              {pwError}
            </div>
          )}

          {pwSuccess && (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700"
            >
              {pwSuccess}
            </div>
          )}

          <form
            onSubmit={handleChangePassword}
            className="grid grid-cols-1 gap-3 sm:grid-cols-3"
          >
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current password"
              aria-label="Current password"
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (8+ chars)"
              aria-label="New password"
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <button
              type="submit"
              disabled={isUpdatingPw}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              {isUpdatingPw ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}

export default Settings
