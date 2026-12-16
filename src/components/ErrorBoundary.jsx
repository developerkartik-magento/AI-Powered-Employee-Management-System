import { Component } from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import EmptyState from '@/components/ui/EmptyState'

/**
 * Catches render errors (and failed page downloads) so one broken page shows
 * a recovery screen instead of a blank app. Reset it by changing `resetKey`
 * (MainLayout passes the pathname, so navigating away recovers).
 */
export default class ErrorBoundary extends Component {
  state = { error: null, resetKey: this.props.resetKey }

  static getDerivedStateFromError(error) {
    return { error }
  }

  static getDerivedStateFromProps(props, state) {
    return props.resetKey !== state.resetKey ? { error: null, resetKey: props.resetKey } : null
  }

  componentDidCatch(error, info) {
    console.error('Page crashed:', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    const chunkFailed = /dynamically imported module|Loading chunk|Failed to fetch/i.test(this.state.error.message ?? '')
    return (
      <Card>
        <EmptyState
          icon={AlertTriangle}
          title={chunkFailed ? 'This page could not be loaded' : 'Something went wrong'}
          description={
            chunkFailed
              ? 'Check your connection, then reload the page.'
              : 'An unexpected error stopped this page from showing. Your saved data is safe.'
          }
          action={
            <Button leftIcon={RotateCcw} onClick={() => window.location.reload()}>
              Reload page
            </Button>
          }
        />
      </Card>
    )
  }
}
