import Badge from '@/components/ui/Badge'
import { STATUS_BADGE_VARIANT } from '@/config/employee'

export default function EmployeeStatusBadge({ status }) {
  return (
    <Badge variant={STATUS_BADGE_VARIANT[status] ?? 'neutral'} dot>
      {status}
    </Badge>
  )
}
