import { forwardRef } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/cn'

const variants = {
  primary: 'bg-primary-600 text-white shadow-sm hover:bg-primary-700 active:bg-primary-800 dark:hover:bg-primary-500 dark:active:bg-primary-600',
  secondary: 'bg-surface text-fg border border-border shadow-sm hover:bg-slate-50',
  ghost: 'text-fg-muted hover:bg-slate-100 hover:text-fg',
  danger: 'bg-red-600 text-white shadow-sm hover:bg-red-700 dark:bg-[#dc2626] dark:hover:bg-[#b91c1c]', // fixed reds keep white text >= 4.5:1 in dark mode
  link: 'text-accent hover:text-primary-700 hover:underline underline-offset-4 px-0 h-auto',
}

const sizes = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-9 px-4 text-sm gap-2',
  lg: 'h-10 px-5 text-sm gap-2',
  icon: 'h-9 w-9',
}

const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    leftIcon: LeftIcon,
    rightIcon: RightIcon,
    className,
    children,
    disabled,
    type = 'button',
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-lg font-medium whitespace-nowrap transition-colors',
        'disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        LeftIcon && <LeftIcon className="size-4" aria-hidden="true" />
      )}
      {children}
      {RightIcon && !loading && <RightIcon className="size-4" aria-hidden="true" />}
    </button>
  )
})

export default Button
