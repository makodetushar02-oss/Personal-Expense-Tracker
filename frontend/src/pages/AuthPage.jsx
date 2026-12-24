import { useRef, useState } from 'react'
import { Eye, EyeOff, Lock, Mail, Moon, Sparkles, Sun, User } from 'lucide-react'
import HeroIllustration from '../components/HeroIllustration'
import LoadingHud from '../components/LoadingHud'
import { DEMO_MODE_AVAILABLE } from '../config/demoMode'
import {
  forgotPassword,
  loginUser,
  registerUser,
  resetPassword,
  verifyOtp,
} from '../services/auth.service'

/**
 * Landing and Authentication page matching the pastel SaaS reference layout
 * while preserving full login, registration, password reset, and OTP flows.
 */
function AuthPage({
  onAuthSuccess,
  onEnterDemo,
  theme = 'light',
  onToggleTheme,
}) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showResetPassword, setShowResetPassword] = useState(false)
  const [resetToken, setResetToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [stage, setStage] = useState('credentials')
  const [challengeId, setChallengeId] = useState('')
  const [challengeEmail, setChallengeEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [localTheme, setLocalTheme] = useState(theme)

  const emailInputRef = useRef(null)
  const nameInputRef = useRef(null)

  const activeTheme = onToggleTheme ? theme : localTheme
  const isDark = activeTheme === 'dark'
  const isRegister = mode === 'register'

  function handleThemeSwitch(targetTheme) {
    if (onToggleTheme) {
      if (targetTheme !== theme) onToggleTheme()
      return
    }
    setLocalTheme(targetTheme)
    document.documentElement.classList.toggle('dark', targetTheme === 'dark')
    localStorage.setItem('expense_tracker_theme', targetTheme)
  }

  function switchMode(nextMode) {
    setMode(nextMode)
    setStage('credentials')
    setError('')
    setNotice('')
    setShowPassword(false)
  }

  function handleGetStarted() {
    if (stage !== 'credentials') {
      setStage('credentials')
    }
    const targetRef = isRegister ? nameInputRef : emailInputRef
    targetRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setTimeout(() => {
      targetRef.current?.focus()
    }, 200)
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

  const cardTitle =
    stage === 'otp'
      ? 'Verify Email'
      : stage === 'forgot'
        ? 'Forgot Password'
        : stage === 'reset'
          ? 'Reset Password'
          : isRegister
            ? 'Create Account'
            : 'Sign In'

  const cardSubtitle =
    stage === 'otp'
      ? 'Enter the 6-digit code sent to your inbox'
      : stage === 'forgot'
        ? 'We will send you reset instructions'
        : stage === 'reset'
          ? 'Choose a new secure password'
          : isRegister
            ? 'Start tracking your finances'
            : 'Welcome back!'

  const hudStatus =
    stage === 'otp'
      ? 'VERIFYING CODE...'
      : stage === 'forgot'
        ? 'DISPATCHING RESET...'
        : stage === 'reset'
          ? 'UPDATING CREDENTIALS...'
          : isRegister
            ? 'CREATING ACCOUNT...'
            : 'AUTHENTICATING...'

  return (
    <div
      id="home"
      className="hero-pastel-bg relative min-h-screen overflow-x-hidden text-[#101A45] transition-colors duration-300 dark:text-slate-100"
    >
      {/* Top Navigation Bar */}
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-10 sm:py-6">
        <a
          href="#home"
          className="flex items-center gap-3 focus:outline-none"
        >
          {/* Blue Wallet Logo */}
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#3B82F6] via-[#2563EB] to-[#1D4ED8] shadow-[0_8px_18px_-4px_rgba(37,99,235,0.45)]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5 text-white"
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
          <span className="text-lg font-bold tracking-tight text-[#101A45] sm:text-xl dark:text-white">
            ExpenseTracker
          </span>
        </a>

        <div className="flex items-center gap-4 sm:gap-8">
          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-sm font-medium text-[#101A45]/85 md:flex dark:text-slate-200/85"
          >
            <a
              href="#home"
              className="transition-colors hover:text-[#2563EB] dark:hover:text-blue-400"
            >
              Home
            </a>
            <a
              href="#features"
              className="transition-colors hover:text-[#2563EB] dark:hover:text-blue-400"
            >
              Features
            </a>
            <a
              href="#about"
              className="transition-colors hover:text-[#2563EB] dark:hover:text-blue-400"
            >
              About
            </a>
          </nav>

          {/* Compact Pill Light/Dark Theme Toggle */}
          <div
            role="group"
            aria-label="Theme toggle"
            className="flex items-center gap-0.5 rounded-full border border-white/80 bg-white/90 p-1 shadow-[0_6px_18px_-4px_rgba(16,26,69,0.14)] backdrop-blur-md dark:border-white/15 dark:bg-slate-900/85"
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
        </div>
      </header>

      {/* Main 3-Part Hero Section */}
      <main className="mx-auto flex min-h-[calc(100vh-88px)] w-full max-w-7xl items-center px-5 pb-12 pt-4 sm:px-10">
        <div className="os-enter grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-6">
          {/* Left Section: Hero Headline, Subtitle & CTA */}
          <div className="space-y-6 text-center lg:col-span-4 lg:text-left">
            <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-[#101A45] sm:text-5xl xl:text-[52px] dark:text-white">
              Take Control
              <br />
              of <span className="text-[#2563EB] dark:text-blue-400">Your Money</span>
            </h1>

            <p className="mx-auto max-w-sm text-base leading-relaxed text-[#101A45]/75 sm:text-[17px] lg:mx-0 dark:text-slate-300">
              Track expenses, set budgets,
              <br className="hidden sm:inline" /> and build a brighter financial future.
            </p>

            <div className="pt-1">
              <button
                type="button"
                onClick={handleGetStarted}
                className="hero-cta-btn inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold text-white sm:text-base"
              >
                <span>Get Started</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          {/* Center Section: 3D-Style Illustration */}
          <div className="flex items-center justify-center lg:col-span-4">
            <HeroIllustration />
          </div>

          {/* Right Section: Floating White Login Card */}
          <div className="flex justify-center lg:col-span-4 lg:justify-end">
            <div className="relative w-full max-w-[390px] rounded-[24px] border border-white/80 bg-white p-7 shadow-[0_24px_60px_-16px_rgba(16,26,69,0.14)] transition-transform duration-300 hover:-translate-y-0.5 sm:p-9 dark:border-white/12 dark:bg-[#121629] dark:shadow-[0_24px_60px_-16px_rgba(0,0,0,0.65)]">
              {isSubmitting && (
                <LoadingHud
                  variant="overlay"
                  label="LOADING"
                  fileTag="[ AUTH_08 ]"
                  codeTag="PET-2K26"
                  statusText={hudStatus}
                />
              )}

              <div className="mb-6 text-center">
                <h2 className="text-[26px] font-bold tracking-tight text-[#101A45] dark:text-white">
                  {cardTitle}
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {cardSubtitle}
                </p>
              </div>

              {notice && (
                <div
                  role="status"
                  className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                >
                  {notice}
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                >
                  {error}
                </div>
              )}

              {stage === 'credentials' && (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {isRegister && (
                    <div className="relative">
                      <label htmlFor="auth-name" className="sr-only">
                        Full Name
                      </label>
                      <User
                        aria-hidden="true"
                        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        ref={nameInputRef}
                        id="auth-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full Name"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-3 pl-11 pr-4 text-sm text-[#101A45] placeholder:text-slate-400 transition-all focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#2563EB]/15 dark:border-white/12 dark:bg-slate-900/70 dark:text-white dark:focus:bg-slate-900"
                      />
                    </div>
                  )}

                  <div className="relative">
                    <label htmlFor="auth-email" className="sr-only">
                      Email Address
                    </label>
                    <Mail
                      aria-hidden="true"
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      ref={emailInputRef}
                      id="auth-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email Address"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-3 pl-11 pr-4 text-sm text-[#101A45] placeholder:text-slate-400 transition-all focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#2563EB]/15 dark:border-white/12 dark:bg-slate-900/70 dark:text-white dark:focus:bg-slate-900"
                    />
                  </div>

                  <div className="relative">
                    <label htmlFor="auth-password" className="sr-only">
                      Password
                    </label>
                    <Lock
                      aria-hidden="true"
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        isRegister ? 'Password (min 8 chars)' : 'Password'
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-3 pl-11 pr-11 text-sm text-[#101A45] placeholder:text-slate-400 transition-all focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#2563EB]/15 dark:border-white/12 dark:bg-slate-900/70 dark:text-white dark:focus:bg-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition-colors hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {!isRegister && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setStage('forgot')
                          setError('')
                          setNotice('')
                        }}
                        className="text-xs font-medium text-slate-500 transition-colors hover:text-[#2563EB] dark:text-slate-400 dark:hover:text-blue-400"
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="hero-cta-btn mt-1 w-full rounded-full py-3 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {isSubmitting
                      ? 'Please wait...'
                      : isRegister
                        ? 'Create Account'
                        : 'Sign In'}
                  </button>

                  {DEMO_MODE_AVAILABLE && onEnterDemo && (
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={onEnterDemo}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#2563EB]/25 bg-[#DCEBFF]/55 py-2.5 text-sm font-semibold text-[#2563EB] transition-all hover:-translate-y-0.5 hover:bg-[#DCEBFF] dark:border-blue-400/25 dark:bg-blue-500/12 dark:text-blue-300 dark:hover:bg-blue-500/20"
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>Explore Demo</span>
                      </button>
                    </div>
                  )}

                  <p className="pt-2 text-center text-xs text-slate-500 dark:text-slate-400">
                    {isRegister ? (
                      <>
                        Already have an account?{' '}
                        <button
                          type="button"
                          onClick={() => switchMode('login')}
                          className="font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                        >
                          Sign In
                        </button>
                      </>
                    ) : (
                      <>
                        Don&apos;t have an account?{' '}
                        <button
                          type="button"
                          onClick={() => switchMode('register')}
                          className="font-semibold text-[#2563EB] hover:underline dark:text-blue-400"
                        >
                          Register
                        </button>
                      </>
                    )}
                  </p>
                </form>
              )}

              {stage === 'forgot' && (
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div className="relative">
                    <label htmlFor="forgot-email" className="sr-only">
                      Account Email
                    </label>
                    <Mail
                      aria-hidden="true"
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="forgot-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email Address"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-3 pl-11 pr-4 text-sm text-[#101A45] placeholder:text-slate-400 transition-all focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#2563EB]/15 dark:border-white/12 dark:bg-slate-900/70 dark:text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="hero-cta-btn w-full rounded-full py-3 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {isSubmitting ? 'Sending...' : 'Request Reset'}
                  </button>
                  <button
                    type="button"
                    onClick={returnToCredentials}
                    className="w-full py-1.5 text-xs font-medium text-slate-500 hover:text-[#101A45] dark:text-slate-400 dark:hover:text-white"
                  >
                    Back to Sign In
                  </button>
                </form>
              )}

              {stage === 'reset' && (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div>
                    <label htmlFor="reset-token" className="sr-only">
                      Reset Token
                    </label>
                    <input
                      id="reset-token"
                      type="text"
                      value={resetToken}
                      onChange={(e) => setResetToken(e.target.value)}
                      placeholder="Paste reset token"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-[#101A45] placeholder:text-slate-400 transition-all focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#2563EB]/15 dark:border-white/12 dark:bg-slate-900/70 dark:text-white"
                    />
                  </div>
                  <div className="relative">
                    <label htmlFor="reset-password" className="sr-only">
                      New Password
                    </label>
                    <Lock
                      aria-hidden="true"
                      className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="reset-password"
                      type={showResetPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="New Password (min 8 chars)"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-3 pl-11 pr-11 text-sm text-[#101A45] placeholder:text-slate-400 transition-all focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#2563EB]/15 dark:border-white/12 dark:bg-slate-900/70 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetPassword((prev) => !prev)}
                      aria-label={
                        showResetPassword ? 'Hide password' : 'Show password'
                      }
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      {showResetPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="hero-cta-btn w-full rounded-full py-3 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {isSubmitting ? 'Updating...' : 'Reset Password'}
                  </button>
                  <button
                    type="button"
                    onClick={returnToCredentials}
                    className="w-full py-1.5 text-xs font-medium text-slate-500 hover:text-[#101A45] dark:text-slate-400 dark:hover:text-white"
                  >
                    Back to Sign In
                  </button>
                </form>
              )}

              {stage === 'otp' && (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                    Code sent to <strong>{challengeEmail}</strong> (expires in 10 min).
                  </p>
                  <div>
                    <label htmlFor="auth-otp" className="sr-only">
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
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-center text-lg tracking-[0.4em] text-[#101A45] transition-all focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#2563EB]/15 dark:border-white/12 dark:bg-slate-900/70 dark:text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="hero-cta-btn w-full rounded-full py-3 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {isSubmitting ? 'Verifying...' : 'Verify and Continue'}
                  </button>
                  <button
                    type="button"
                    onClick={returnToCredentials}
                    disabled={isSubmitting}
                    className="w-full py-1.5 text-xs font-medium text-slate-500 hover:text-[#101A45] disabled:opacity-60 dark:text-slate-400 dark:hover:text-white"
                  >
                    Back
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Subtle Below-the-Fold Sections for Header Navigation */}
      <section
        id="features"
        className="mx-auto max-w-7xl px-5 py-14 sm:px-10"
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              title: 'Smart Expense Tracking',
              desc: 'Log income and expenses in INR (₹) with instant category filtering and search.',
            },
            {
              title: 'Monthly Budgets & Alerts',
              desc: 'Set category spending limits and receive early warnings before overspending.',
            },
            {
              title: 'Visual Analytics & Recurring',
              desc: 'Monitor cash flow trends, category breakdowns, and automated recurring bills.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-white/75 bg-white/75 p-6 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-900/65"
            >
              <h3 className="text-base font-bold text-[#101A45] dark:text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-[#101A45]/75 dark:text-slate-300">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="about"
        className="mx-auto max-w-7xl px-5 pb-16 sm:px-10"
      >
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-white/75 bg-white/75 p-7 shadow-sm backdrop-blur-md sm:flex-row sm:items-center dark:border-white/10 dark:bg-slate-900/65">
          <div>
            <h3 className="text-lg font-bold text-[#101A45] dark:text-white">
              About ExpenseTracker
            </h3>
            <p className="mt-1 text-sm text-[#101A45]/75 dark:text-slate-300">
              Built to keep personal budgeting clear, secure, and effortless across every device.
            </p>
          </div>
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault()
              handleGetStarted()
            }}
            className="hero-cta-btn shrink-0 rounded-full px-6 py-2.5 text-sm font-semibold text-white"
          >
            Sign In Now →
          </a>
        </div>
      </section>
    </div>
  )
}

export default AuthPage
