import { forwardRef, useId } from 'react'
import { cn } from '@/lib/cn'

const Checkbox = forwardRef(function Checkbox({ label, description, className, id, ...props }, ref) {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <div className={cn('flex items-start gap-2.5', className)}>
      <input
        ref={ref}
        id={inputId}
        type="checkbox"
        className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-border-strong accent-primary-600"
        {...props}
      />
      <label htmlFor={inputId} className="cursor-pointer text-sm text-fg">
        {label}
        {description && <span className="block text-xs text-fg-muted">{description}</span>}
      </label>
    </div>
  )
})

export default Checkbox
