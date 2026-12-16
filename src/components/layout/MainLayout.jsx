import { Suspense, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'
import ErrorBoundary from '@/components/ErrorBoundary'
import { Loading } from '@/components/ui'

export default function MainLayout() {
  const { pathname } = useLocation()
  // The drawer stays open only on the page it was opened from, so navigating closes it.
  const [openedOn, setOpenedOn] = useState(null)
  const mobileOpen = openedOn === pathname
  const setMobileOpen = (open) => setOpenedOn(open ? pathname : null)

  return (
    <div className="min-h-screen bg-app">
      <Sidebar mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
      <div className="flex min-h-screen flex-col lg:pl-sidebar">
        <Header onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">
            <ErrorBoundary resetKey={pathname}>
              <Suspense fallback={<Loading fullPage label="Loading page…" />}>
                <Outlet />
              </Suspense>
            </ErrorBoundary>
          </div>
        </main>
      </div>
    </div>
  )
}
