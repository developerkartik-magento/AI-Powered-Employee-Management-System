import { Building2, LogIn, Pencil, Trash2, UserCheck, UserPlus, UserX } from 'lucide-react'

const activityStyle = {
  joined: { icon: LogIn, tone: 'bg-primary-100 text-primary-700' },
  created: { icon: UserPlus, tone: 'bg-emerald-100 text-emerald-700' },
  updated: { icon: Pencil, tone: 'bg-primary-100 text-primary-700' },
  activated: { icon: UserCheck, tone: 'bg-emerald-100 text-emerald-700' },
  deactivated: { icon: UserX, tone: 'bg-amber-100 text-amber-700' },
  deleted: { icon: Trash2, tone: 'bg-red-100 text-red-700' },
  department: { icon: Building2, tone: 'bg-indigo-100 text-indigo-600' },
}

/** Icon and colour for an activity type. */
export const getActivityStyle = (type) => activityStyle[type] ?? activityStyle.updated
