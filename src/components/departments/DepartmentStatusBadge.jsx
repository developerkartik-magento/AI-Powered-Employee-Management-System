import Badge from '@/components/ui/Badge'
import { DEPARTMENT_STATUS_VARIANT } from '@/config/department'

export default function DepartmentStatusBadge({ status }) {
  return (
    <Badge variant={DEPARTMENT_STATUS_VARIANT[status] ?? 'neutral'} dot>
      {status}
    </Badge>
  )
}
