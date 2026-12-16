import { forwardRef, useId } from 'react'
import { cn } from '@/lib/cn'
import { fieldBase, FieldWrapper } from './Input'

const Textarea = forwardRef(function Textarea(
  { label, hint, error, className, wrapperClassName, id, required, rows = 3, ...props },
  ref,
) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <FieldWrapper id={fieldId} label={label} hint={hint} error={error} required={required} className={wrapperClassName}>
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        required={required}
        aria-invalid={!!error}
        className={cn(fieldBase, 'resize-y px-3 py-2', error && 'border-red-400', className)}
        {...props}
      />
    </FieldWrapper>
  )
})

export default Textarea
