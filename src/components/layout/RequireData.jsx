import { useState } from 'react'
import { CloudOff, RefreshCw } from 'lucide-react'
import { Outlet } from 'react-router-dom'
import { Button, Card, EmptyState, Loading } from '@/components/ui'
import { useEmployees } from '@/context/EmployeeContext'

/**
 * Wraps pages that show employee or department data. They render only once the
 * data has loaded, so no page has to handle "not loaded yet" itself.
 */
export default function RequireData() {
  const { loaded, loadError, refresh } = useEmployees()
  const [retrying, setRetrying] = useState(false)

  const retry = async () => {
    setRetrying(true)
    await refresh()
    setRetrying(false)
  }

  const retryButton = (
    <Button variant="secondary" size="sm" leftIcon={RefreshCw} loading={retrying} onClick={retry}>
      Try again
    </Button>
  )

  if (!loaded && !loadError) return <Loading fullPage label="Loading your directory…" />
  if (!loaded) {
    return (
      <Card role="alert">
        <EmptyState icon={CloudOff} title="Couldn't load your directory" description={loadError.message} action={retryButton} />
      </Card>
    )
  }
  return (
    <>
      {loadError && (
        <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-card border border-border bg-surface px-4 py-3 text-sm text-fg">
          <p>Couldn&apos;t get the latest data, so this page may be out of date.</p>
          {retryButton}
        </div>
      )}
      <Outlet />
    </>
  )
}
