import { cn } from '@/lib/cn'

export function Card({ as: Tag = 'div', className, children, ...props }) {
  return (
    <Tag className={cn('rounded-card border border-border bg-surface shadow-card', className)} {...props}>
      {children}
    </Tag>
  )
}

export function CardHeader({ title, description, action, className, children }) {
  return (
    <div className={cn('flex items-start justify-between gap-4 border-b border-border px-5 py-4', className)}>
      <div className="min-w-0">
        {title && <h3 className="text-base font-semibold text-fg">{title}</h3>}
        {description && <p className="mt-0.5 text-sm text-fg-muted">{description}</p>}
        {children}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

export function CardContent({ className, children }) {
  return <div className={cn('p-5', className)}>{children}</div>
}

export function CardFooter({ className, children }) {
  return (
    <div className={cn('flex items-center justify-end gap-2 border-t border-border px-5 py-3', className)}>{children}</div>
  )
}

export default Card
