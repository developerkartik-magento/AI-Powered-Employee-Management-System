import { AlertTriangle } from 'lucide-react'
import Modal from './Modal'
import Button from './Button'

/** Confirmation modal for destructive or important actions. While `loading`, it can't be closed or confirmed twice. */
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onCancel}
      size="sm"
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} disabled={loading} data-autofocus>{cancelLabel}</Button>
          <Button variant={variant} onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
        </>
      }
    >
      <div className="flex gap-3">
        <span
          className={
            variant === 'danger'
              ? 'flex size-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600'
              : 'flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-50 text-accent'
          }
        >
          <AlertTriangle className="size-4.5" aria-hidden="true" />
        </span>
        <p className="text-sm text-fg-muted">{description}</p>
      </div>
    </Modal>
  )
}
