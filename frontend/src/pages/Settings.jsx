import { useState } from 'react'
import { Download, KeyRound, LogOut, Moon, ShieldCheck, Sun } from 'lucide-react'
import { changePassword } from '../services/auth.service'
import { exportTransactionsToCsv } from '../utils/exportCsv'

/**
 * Settings page designed as a calm centered account & preference hub.
 */
function Settings({
  user,
  theme,
  onToggleTheme,
  transactions,
  onLogoutAll,
  isDemoMode = false,
}) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [pwError, setPwError] = useState('')
  const [pwSuccess, setPwSuccess] = useState('')
  const [isUpdatingPw, setIsUpdatingPw] = useState(false)

  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'U'
  const isDark = theme === 'dark'

  function handleThemeSwitch(targetTheme) {
    if (onToggleTheme && targetTheme !== theme) {
      onToggleTheme()
    }
  }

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

    if (isDemoMode) {
      setCurrentPassword('')
      setNewPassword('')
      setPwSuccess(
        'Demo mode: password update simulated locally (not saved to a backend).'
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
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-[#101A45] sm:text-[28px] dark:text-white">
          Account & Preferences
        </h2>
        <p className="mt-1 text-sm text-[#101A45]/70 dark:text-slate-300">
          Manage your personal profile, appearance, data exports, and session security.
        </p>
      </div>

      {/* Centered Profile Banner */}
      <section className="fintech-card flex flex-wrap items-center justify-between gap-4 rounded-[24px] border p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#3B82F6] via-[#2563EB] to-[#7C3AED] text-xl font-extrabold text-white shadow-[0_10px_24px_-6px_rgba(37,99,235,0.45)]">
            {initial}
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#101A45] dark:text-white">
              {user?.name || 'Account User'}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {user?.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#DCEBFF] px-3.5 py-1 text-xs font-bold text-[#2563EB] dark:bg-blue-500/20 dark:text-blue-300">
            INR (₹)
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Protected
          </span>
        </div>
      </section>

      {/* Preferences & Data */}
      <section className="fintech-card divide-y divide-slate-200/70 rounded-[24px] border dark:divide-white/10">
        <div className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <h3 className="text-base font-bold text-[#101A45] dark:text-white">
              Appearance Theme
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose between soft pastel Light mode or midnight Dark mode
            </p>
          </div>

          <div
            role="group"
            aria-label="Appearance theme"
            className="flex items-center gap-1 rounded-full border border-slate-200/80 bg-slate-100/80 p-1 dark:border-white/12 dark:bg-slate-900/80"
          >
            <button
              type="button"
              onClick={() => handleThemeSwitch('light')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                !isDark
                  ? 'bg-white text-[#2563EB] shadow-2xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => handleThemeSwitch('dark')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                isDark
                  ? 'bg-[#2563EB] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-[#101A45]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              <span>Dark</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <h3 className="text-base font-bold text-[#101A45] dark:text-white">
              Export Financial Records
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Download all {transactions.length} recorded transactions as a CSV file
            </p>
          </div>

          <button
            type="button"
            disabled={transactions.length === 0}
            onClick={() => exportTransactionsToCsv(transactions)}
            className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-[#DCEBFF]/80 px-4 py-2 text-xs font-semibold text-[#2563EB] transition-colors hover:bg-[#DCEBFF] disabled:opacity-50 dark:border-blue-400/20 dark:bg-blue-500/15 dark:text-blue-300"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </section>

      {/* Security & Active Sessions */}
      <section className="fintech-card rounded-[24px] border p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E7D5FF] text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
              <KeyRound className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[#101A45] dark:text-white">
                Security & Active Sessions
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Update your password or revoke all signed-in devices
              </p>
            </div>
          </div>

          {onLogoutAll && (
            <button
              type="button"
              onClick={onLogoutAll}
              className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out All Devices</span>
            </button>
          )}
        </div>

        {pwError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
          >
            {pwError}
          </div>
        )}

        {pwSuccess && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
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
            className="fintech-input rounded-xl border px-3.5 py-2.5 text-sm"
          />
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (8+ chars)"
            aria-label="New password"
            className="fintech-input rounded-xl border px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={isUpdatingPw}
            className="hero-cta-btn rounded-full px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {isUpdatingPw ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </section>
    </div>
  )
}

export default Settings
