import { useCallback, useEffect, useState } from 'react'
import { AuthContext } from './authContextInstance'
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

/**
 * Provides memory-only access-token session state, automatic cookie refresh on boot,
 * and single/global logout actions.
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
    setAuthSession(session)
    setUser(session.user)
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutUser()
    } finally {
      clearAuthToken()
      setUser(null)
    }
  }, [])

  const logoutAll = useCallback(async () => {
    try {
      await logoutAllDevices()
    } finally {
      clearAuthToken()
      setUser(null)
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isCheckingAuth,
        applyAuthSession,
        logout,
        logoutAll,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
