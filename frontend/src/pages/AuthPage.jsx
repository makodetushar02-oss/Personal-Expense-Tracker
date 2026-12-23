import { useState } from 'react'
import {
  forgotPassword,
  loginUser,
  registerUser,
  resetPassword,
  verifyOtp,
} from '../services/auth.service'

/**
 * Unified Login, Registration, Password Reset, and optional OTP page.
 */
function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [stage, setStage] = useState('credentials')
  const [challengeId, setChallengeId] = useState('')
  const [challengeEmail, setChallengeEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const isRegister = mode === 'register'

  function switchMode(nextMode) {
    setMode(nextMode)
    setError('')
    setNotice('')
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const trimmedEmail = email.trim()
    const trimmedName = name.trim()

    if (isRegister && !trimmedName) {
      setError('Please enter your name.')
      return
    }
    if (!trimmedEmail) {
      setError('Please enter your email address.')
      return
    }
    if (isRegister && password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (!isRegister && !password) {
      setError('Please enter your password.')
      return
    }

    try {
      setIsSubmitting(true)
      setError('')
      setNotice('')
      const result = isRegister
        ? await registerUser({ name: trimmedName, email: trimmedEmail, password })
        : await loginUser({ email: trimmedEmail, password })

      if (result.accessToken && result.user) {
        onAuthSuccess(result)
        return
      }

      setChallengeId(result.challengeId)
      setChallengeEmail(result.email)
      setOtp('')
      setStage('otp')
    } catch (err) {
      setError(err.message || 'Authentication failed.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleForgotPassword(e) {
    e.preventDefault()
    if (!email.trim()) {
      setError('Please enter your email address.')
      return
    }
    try {
      setIsSubmitting(true)
      setError('')
      const res = await forgotPassword(email.trim())
      setNotice(res.message)
      setStage('reset')
    } catch (err) {
      setError(err.message || 'Could not initiate password reset.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleResetPassword(e) {
    e.preventDefault()
    if (!resetToken.trim() || newPassword.length < 8) {
      setError('Enter the reset token and a new password (at least 8 characters).')
      return
    }
    try {
      setIsSubmitting(true)
      setError('')
      const res = await resetPassword({
        token: resetToken.trim(),
        newPassword,
      })
      setNotice(res.message)
      setResetToken('')
      setNewPassword('')
      setStage('credentials')
      setMode('login')
    } catch (err) {
      setError(err.message || 'Could not reset password.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault()
    if (!/^\d{6}$/.test(otp)) {
      setError('Enter the six-digit verification code.')
      return
    }

    try {
      setIsSubmitting(true)
      setError('')
      const result = await verifyOtp({ challengeId, code: otp })
      onAuthSuccess(result)
    } catch (err) {
      setError(err.message || 'Verification failed.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function returnToCredentials() {
    setStage('credentials')
    setChallengeId('')
    setChallengeEmail('')
    setOtp('')
    setError('')
    setNotice('')
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 p-4 dark:bg-[#090b10]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 hidden overflow-hidden dark:block"
      >
        <div className="os-orb absolute -left-24 -top-24 h-96 w-96 rounded-full bg-indigo-600/15 blur-3xl" />
        <div className="os-orb absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-emerald-500/12 blur-3xl" />
      </div>

      <div className="os-enter relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xs space-y-6 dark:border-white/8 dark:bg-[#12151e]">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-lg font-bold text-white">
            ₹
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            Personal Expense Tracker
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {stage === 'otp'
              ? 'Verify your email to continue'
              : stage === 'forgot'
                ? 'Request a password reset'
                : stage === 'reset'
                  ? 'Set a new password'
                  : isRegister
                    ? 'Create your account to track daily finances'
                    : 'Sign in to access your dashboard'}
          </p>
        </div>

        {stage === 'credentials' && (
          <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            {[
              { id: 'login', label: 'Sign In' },
              { id: 'register', label: 'Register' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchMode(tab.id)}
                className={`rounded-lg py-2 text-sm font-medium transition-colors ${
                  mode === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-700"
          >
            {notice}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        {stage === 'credentials' && (
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label
                htmlFor="auth-name"
                className="block text-sm font-medium text-slate-700"
              >
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Tushar Makode"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-sm font-medium text-slate-700"
            >
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-sm font-medium text-slate-700"
            >
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isRegister ? 'At least 8 characters' : 'Your password'}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-60"
          >
            {isSubmitting
              ? 'Please wait...'
              : isRegister
                ? 'Create Account'
                : 'Sign In'}
          </button>

          {!isRegister && (
            <button
              type="button"
              onClick={() => {
                setStage('forgot')
                setError('')
                setNotice('')
              }}
              className="w-full py-1 text-xs font-medium text-slate-500 hover:text-emerald-600"
            >
              Forgot password?
            </button>
          )}
        </form>
        )}

        {stage === 'forgot' && (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <div>
              <label
                htmlFor="forgot-email"
                className="block text-sm font-medium text-slate-700"
              >
                Account Email
              </label>
              <input
                id="forgot-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-60"
            >
              {isSubmitting ? 'Sending...' : 'Request Reset'}
            </button>
            <button
              type="button"
              onClick={returnToCredentials}
              className="w-full py-2 text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Back to Sign In
            </button>
          </form>
        )}

        {stage === 'reset' && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label
                htmlFor="reset-token"
                className="block text-sm font-medium text-slate-700"
              >
                Reset Token
              </label>
              <input
                id="reset-token"
                type="text"
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                placeholder="Paste your reset token"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            <div>
              <label
                htmlFor="reset-password"
                className="block text-sm font-medium text-slate-700"
              >
                New Password
              </label>
              <input
                id="reset-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-60"
            >
              {isSubmitting ? 'Updating...' : 'Reset Password'}
            </button>
            <button
              type="button"
              onClick={returnToCredentials}
              className="w-full py-2 text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              Back to Sign In
            </button>
          </form>
        )}

        {stage === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <p className="text-center text-sm text-slate-600">
              We sent a six-digit code to <strong>{challengeEmail}</strong>. The code expires in 10 minutes.
            </p>
            <div>
              <label
                htmlFor="auth-otp"
                className="block text-sm font-medium text-slate-700"
              >
                Verification code
              </label>
              <input
                id="auth-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-center text-lg tracking-[0.4em] text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700 disabled:opacity-60"
            >
              {isSubmitting ? 'Verifying...' : 'Verify and Continue'}
            </button>
            <button
              type="button"
              onClick={returnToCredentials}
              disabled={isSubmitting}
              className="w-full py-2 text-sm font-medium text-slate-600 hover:text-slate-900 disabled:opacity-60"
            >
              Back
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default AuthPage
