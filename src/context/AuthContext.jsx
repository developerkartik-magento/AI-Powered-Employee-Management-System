import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as authService from '@/services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // True until the server has told us whether this browser has a valid session.
  const [checking, setChecking] = useState(true)
  // True after the user clicks "Sign out" (vs. a session expiring), so the
  // login page doesn't send the next sign-in back to the previous page.
  const [signedOut, setSignedOut] = useState(false)

  // On load, ask the server who is signed in (the session cookie is sent automatically).
  useEffect(() => {
    let active = true
    authService
      .getCurrentUser()
      .catch(() => null) // server unreachable: show the login page, which explains on submit
      .then((u) => {
        if (!active) return
        setUser(u)
        setChecking(false)
      })
    return () => {
      active = false
    }
  }, [])

  // A 401 on any signed-in request means the session ended on the server
  // (expired, or signed out by a password change elsewhere).
  const handleAuthError = useCallback((error) => {
    if (error?.status === 401) setUser(null)
    throw error
  }, [])

  const login = useCallback(async (credentials) => {
    const u = await authService.login(credentials)
    setSignedOut(false)
    setUser(u)
    return u
  }, [])

  const register = useCallback(async (data) => {
    const u = await authService.register(data)
    setSignedOut(false)
    setUser(u)
    return u
  }, [])

  const logout = useCallback(async () => {
    // Leave the app straight away; the server call only has to delete the session.
    setSignedOut(true)
    setUser(null)
    try {
      await authService.logout()
    } catch {
      // Server unreachable: the session simply expires on its own.
    }
  }, [])

  const updateProfile = useCallback(
    async (data) => {
      const u = await authService.updateProfile(data).catch(handleAuthError)
      setUser(u)
      return u
    },
    [handleAuthError],
  )

  const changePassword = useCallback((data) => authService.changePassword(data).catch(handleAuthError), [handleAuthError])

  const value = useMemo(
    () => ({ user, isAuthenticated: !!user, checking, signedOut, login, register, logout, updateProfile, changePassword }),
    [user, checking, signedOut, login, register, logout, updateProfile, changePassword],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
