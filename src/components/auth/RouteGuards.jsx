import { Suspense } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Loading } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'

/** Renders child routes only for signed-in users; otherwise sends them to /login. */
export function RequireAuth() {
  const { isAuthenticated, checking, signedOut } = useAuth()
  const location = useLocation()
  if (checking) return <Loading fullPage label="Checking your session…" />
  if (!isAuthenticated) return <Navigate to="/login" replace state={signedOut ? undefined : { from: location }} />
  return <Outlet />
}

/**
 * Login/register pages: signed-in users go to the page they originally
 * requested (saved by RequireAuth), or the dashboard.
 */
export function PublicOnly() {
  const { isAuthenticated, checking } = useAuth()
  const location = useLocation()
  if (checking) return <Loading fullPage label="Checking your session…" />
  if (isAuthenticated) {
    const from = location.state?.from
    const to = from ? `${from.pathname}${from.search ?? ''}` : '/'
    return <Navigate to={to} replace />
  }
  return (
    <Suspense fallback={<Loading fullPage label="Loading…" />}>
      <Outlet />
    </Suspense>
  )
}
