import { Construction } from 'lucide-react'
import { Card, EmptyState, PageHeader } from '@/components/ui'

/** Temporary page used by routes whose real screens arrive in later prompts. */
export default function PlaceholderPage({ title, description, icon = Construction }) {
  return (
    <>
      <PageHeader title={title} description={description} />
      <Card>
        <EmptyState
          icon={icon}
          title={`${title} is coming soon`}
          description="The layout and design system are in place. This screen will be built in an upcoming step."
        />
      </Card>
    </>
  )
}
