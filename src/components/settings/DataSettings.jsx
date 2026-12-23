import { useState } from 'react'
import { MessageSquareX, RotateCcw } from 'lucide-react'
import { Button, Card, CardHeader, ConfirmDialog, useToast } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useEmployees } from '@/context/EmployeeContext'
import { clearConversations } from '@/services/assistantHistoryService'

const ACTIONS = {
  reset: {
    title: 'Reset demo data?',
    description:
      'All employees, departments and activity go back to the original sample data, for everyone who uses this server. All changes will be lost. This cannot be undone.',
    confirmLabel: 'Reset data',
  },
  chats: {
    title: 'Clear assistant history?',
    description: 'All your saved AI Assistant conversations will be deleted. This cannot be undone.',
    confirmLabel: 'Clear history',
  },
}

export default function DataSettings() {
  const { resetData, loaded, employees, departments } = useEmployees()
  const { user } = useAuth()
  const toast = useToast()
  const [pending, setPending] = useState(null)
  const [saving, setSaving] = useState(false)

  const confirm = async () => {
    if (pending === 'reset') {
      setSaving(true)
      try {
        await resetData()
        toast.success('Demo data restored', 'Employees, departments and activity were reset.')
      } catch (err) {
        toast.error('Could not reset the data', err.message)
      }
      setSaving(false)
    } else {
      clearConversations(user.id)
      toast.success('Assistant history cleared')
    }
    setPending(null)
  }

  const rows = [
    {
      key: 'reset',
      icon: RotateCcw,
      title: 'Reset demo data',
      description: `Restore the sample directory.${loaded ? ` Currently ${employees.length} employees in ${departments.length} departments.` : ''}`,
      button: 'Reset',
    },
    {
      key: 'chats',
      icon: MessageSquareX,
      title: 'Clear assistant history',
      description: 'Delete your saved AI Assistant conversations from this browser.',
      button: 'Clear',
    },
  ]

  return (
    <Card as="section" aria-labelledby="data-heading">
      <CardHeader
        title={<span id="data-heading">Data &amp; storage</span>}
        description="Your account, employees, departments and activity are stored on the server. Assistant conversations stay in this browser."
      />
      <ul className="divide-y divide-border">
        {rows.map(({ key, icon: Icon, title, description, button }) => (
          <li key={key} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 gap-3">
              <Icon className="mt-0.5 size-5 shrink-0 text-fg-muted" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-fg">{title}</p>
                <p className="text-sm text-fg-muted">{description}</p>
              </div>
            </div>
            <Button variant="secondary" size="sm" className="shrink-0 self-start sm:self-center" onClick={() => setPending(key)}>
              {button}
            </Button>
          </li>
        ))}
      </ul>
      <ConfirmDialog
        open={!!pending}
        variant="danger"
        loading={saving}
        {...(ACTIONS[pending] ?? {})}
        onConfirm={confirm}
        onCancel={() => setPending(null)}
      />
    </Card>
  )
}
