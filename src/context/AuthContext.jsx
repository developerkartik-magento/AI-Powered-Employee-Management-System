import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as authService from '@/services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getCurrentUser())
  // True after the user clicks "Sign out" (vs. a session expiring), so the
  // login page doesn't send the next sign-in back to the previous page.
  const [signedOut, setSignedOut] = useState(false)

  // Make sure the demo HR account exists (no-op when disabled or already created).
  useEffect(() => {
    authService.ensureDemoAccount()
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

  const logout = useCallback(() => {
    authService.logout()
    setSignedOut(true)
    setUser(null)
  }, [])

  const updateProfile = useCallback(
    (data) => {
      const u = authService.updateProfile(user.id, data)
      setUser(u)
      return u
    },
    [user],
  )

  const changePassword = useCallback((data) => authService.changePassword(user.id, data), [user])

  const value = useMemo(
    () => ({ user, isAuthenticated: !!user, signedOut, login, register, logout, updateProfile, changePassword }),
    [user, signedOut, login, register, logout, updateProfile, changePassword],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
