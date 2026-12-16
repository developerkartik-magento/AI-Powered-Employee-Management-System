import { Sparkles } from 'lucide-react'
import { cn } from '@/lib/cn'

export default function AssistantAvatar({ className }) {
  return (
    <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-600 text-white shadow-sm', className)}>
      <Sparkles className="size-4" aria-hidden="true" />
    </span>
  )
}
