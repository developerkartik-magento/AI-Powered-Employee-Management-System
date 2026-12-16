import { forwardRef, useId } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/cn'
import { fieldBase, FieldWrapper } from './Input'

/**
 * Native select styled to match Input.
 * options: [{ value, label }] or plain strings.
 */
const Select = forwardRef(function Select(
  { label, hint, error, options = [], placeholder, className, wrapperClassName, id, required, ...props },
  ref,
) {
  const autoId = useId()
  const selectId = id ?? autoId
  return (
    <FieldWrapper id={selectId} label={label} hint={hint} error={error} required={required} className={wrapperClassName}>
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          required={required}
          aria-invalid={!!error}
          className={cn(fieldBase, 'h-9 appearance-none pr-9 pl-3', error && 'border-red-400', className)}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => {
            const o = typeof opt === 'string' ? { value: opt, label: opt } : opt
            return (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            )
          })}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden="true" />
      </div>
    </FieldWrapper>
  )
})

export default Select
