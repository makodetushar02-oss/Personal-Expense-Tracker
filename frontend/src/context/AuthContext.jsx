import { useCallback, useEffect, useState } from 'react'
import { AuthContext } from './authContextInstance'
import { DEMO_MODE_AVAILABLE, DEMO_USER } from '../config/demoMode'
import { setSessionExpiredHandler } from '../services/api'
import {
  logoutAllDevices,
  logoutUser,
  refreshSession,
} from '../services/auth.service'
import {
  clearAuthToken,
  purgeLegacyTokenStorage,
  setAuthSession,
} from '../utils/authHelpers'

const DEMO_SESSION_KEY = 'expense_tracker_demo_active'

/**
 * Provides memory-only access-token session state, automatic cookie refresh on boot,
 * optional frontend-only Demo Mode preview state, and single/global logout actions.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)

  const handleSessionExpired = useCallback(() => {
    clearAuthToken()
    setUser(null)
  }, [])

  useEffect(() => {
    purgeLegacyTokenStorage()
    setSessionExpiredHandler(handleSessionExpired)
    return () => setSessionExpiredHandler(null)
  }, [handleSessionExpired])

  useEffect(() => {
    let isMounted = true

    async function restoreSession() {
      if (
        DEMO_MODE_AVAILABLE &&
        typeof window !== 'undefined' &&
        window.sessionStorage.getItem(DEMO_SESSION_KEY) === 'true'
      ) {
        if (isMounted) {
          setUser(DEMO_USER)
          setIsCheckingAuth(false)
        }
        return
      }

      try {
        const session = await refreshSession()
        if (isMounted) setUser(session.user)
      } catch {
        clearAuthToken()
        if (isMounted) setUser(null)
      } finally {
        if (isMounted) setIsCheckingAuth(false)
      }
    }

    restoreSession()
    return () => {
      isMounted = false
    }
  }, [])

  const applyAuthSession = useCallback((session) => {
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(DEMO_SESSION_KEY)
    }
    setAuthSession(session)
    setUser(session.user)
  }, [])

  const enterDemoMode = useCallback(() => {
    if (!DEMO_MODE_AVAILABLE) return
    clearAuthToken()
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(DEMO_SESSION_KEY, 'true')
    }
    setUser(DEMO_USER)
  }, [])

  const logout = useCallback(async () => {
    const wasDemo = Boolean(user?.isDemo)
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(DEMO_SESSION_KEY)
    }
    try {
      if (!wasDemo) {
        await logoutUser()
      }
    } finally {
      clearAuthToken()
      setUser(null)
    }
  }, [user])

  const logoutAll = useCallback(async () => {
    const wasDemo = Boolean(user?.isDemo)
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(DEMO_SESSION_KEY)
    }
    try {
      if (!wasDemo) {
        await logoutAllDevices()
      }
    } finally {
      clearAuthToken()
      setUser(null)
    }
  }, [user])

  const isDemoMode = Boolean(user?.isDemo)

  return (
    <AuthContext.Provider
      value={{
        user,
        isDemoMode,
        isCheckingAuth,
        applyAuthSession,
        enterDemoMode,
        logout,
        logoutAll,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
