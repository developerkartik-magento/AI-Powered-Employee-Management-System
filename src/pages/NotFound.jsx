import { useNavigate } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import { Button, Card, EmptyState } from '@/components/ui'

export default function NotFound() {
  const navigate = useNavigate()
  return (
    <Card>
      <EmptyState
        icon={SearchX}
        title="Page not found"
        description="The page you are looking for doesn't exist or has been moved."
        action={
          <Button variant="secondary" onClick={() => navigate('/')}>
            Back to dashboard
          </Button>
        }
      />
    </Card>
  )
}
