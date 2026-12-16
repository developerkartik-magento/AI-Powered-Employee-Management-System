import { forwardRef, useId } from 'react'
import { cn } from '@/lib/cn'

export const fieldBase =
  'block w-full rounded-lg border border-border bg-surface text-sm text-fg shadow-sm transition-colors ' +
  'placeholder:text-fg-subtle focus:border-primary-500 focus:outline-none focus:ring-3 focus:ring-primary-100 ' +
  'disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-fg-muted'

export function FieldWrapper({ id, label, hint, error, required, children, className }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-fg">
          {label}
          {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-red-600">{error}</p>
      ) : (
        hint && <p id={`${id}-hint`} className="text-xs text-fg-muted">{hint}</p>
      )}
    </div>
  )
}

const Input = forwardRef(function Input(
  { label, hint, error, leftIcon: LeftIcon, rightElement, className, wrapperClassName, id, required, ...props },
  ref,
) {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <FieldWrapper id={inputId} label={label} hint={hint} error={error} required={required} className={wrapperClassName}>
      <div className="relative">
        {LeftIcon && (
          <LeftIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden="true" />
        )}
        <input
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
          className={cn(
            fieldBase,
            'h-9 px-3',
            LeftIcon && 'pl-9',
            rightElement && 'pr-10',
            error && 'border-red-400 focus:border-red-500 focus:ring-red-100',
            className,
          )}
          {...props}
        />
        {rightElement && <div className="absolute inset-y-0 right-0 flex items-center pr-1.5">{rightElement}</div>}
      </div>
    </FieldWrapper>
  )
})

export default Input
