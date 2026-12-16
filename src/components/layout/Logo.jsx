import { Users } from 'lucide-react'

export default function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary-600 text-white shadow-sm">
        <Users className="size-4.5" aria-hidden="true" />
      </span>
      <span className="text-base font-semibold tracking-tight text-fg">PeopleHub</span>
    </div>
  )
}
