import { useState } from 'react'
import { Mail, Plus, Search, Trash2, UserPlus } from 'lucide-react'
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  DataTable,
  Dropdown,
  DropdownItem,
  EmptyState,
  Input,
  Loading,
  Modal,
  PageHeader,
  Select,
  Skeleton,
} from '@/components/ui'

// Internal reference page (route: /design-system) to review every UI component in one place.
const sampleRows = [
  { id: 1, name: 'Priya Sharma', email: 'priya@peoplehub.io', department: 'Engineering', status: 'Active' },
  { id: 2, name: 'Daniel Kim', email: 'daniel@peoplehub.io', department: 'Design', status: 'Onboarding' },
  { id: 3, name: 'Maria Lopez', email: 'maria@peoplehub.io', department: 'Finance', status: 'On leave' },
]

const statusVariant = { Active: 'success', Onboarding: 'info', 'On leave': 'warning' }

const columns = [
  {
    key: 'name',
    header: 'Employee',
    sortable: true,
    render: (r) => (
      <div className="flex items-center gap-3">
        <Avatar name={r.name} size="sm" />
        <div>
          <p className="font-medium text-fg">{r.name}</p>
          <p className="text-xs text-fg-muted">{r.email}</p>
        </div>
      </div>
    ),
  },
  { key: 'department', header: 'Department', sortable: true },
  {
    key: 'status',
    header: 'Status',
    render: (r) => (
      <Badge variant={statusVariant[r.status]} dot>
        {r.status}
      </Badge>
    ),
  },
]

function Section({ title, children }) {
  return (
    <Card>
      <CardHeader title={title} />
      <CardContent>{children}</CardContent>
    </Card>
  )
}

export default function DesignSystem() {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <>
      <PageHeader
        title="Design system"
        description="Reusable PeopleHub components and tokens."
        actions={<Button leftIcon={Plus}>Primary action</Button>}
      />

      <div className="grid gap-6">
        <Section title="Buttons">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger" leftIcon={Trash2}>Delete</Button>
            <Button variant="link">Link</Button>
            <Button loading>Saving</Button>
            <Button size="sm">Small</Button>
            <Button size="lg" leftIcon={UserPlus}>Large</Button>
            <Button size="icon" variant="secondary" aria-label="Search"><Search className="size-4" /></Button>
          </div>
        </Section>

        <Section title="Form controls">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Full name" placeholder="Jane Doe" required />
            <Input label="Email" leftIcon={Mail} placeholder="jane@company.com" hint="We'll never share it." />
            <Select label="Department" placeholder="Select department" options={['Engineering', 'Design', 'Finance']} />
            <Input label="Employee ID" defaultValue="EMP-01" error="This ID is already in use." />
          </div>
        </Section>

        <Section title="Badges & avatars">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>Neutral</Badge>
            <Badge variant="primary">Primary</Badge>
            <Badge variant="success" dot>Active</Badge>
            <Badge variant="warning" dot>On leave</Badge>
            <Badge variant="danger" dot>Terminated</Badge>
            <Badge variant="info">Info</Badge>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <Avatar name="Priya Sharma" size="xs" />
            <Avatar name="Daniel Kim" size="sm" status="online" />
            <Avatar name="Maria Lopez" size="md" status="away" />
            <Avatar name="Sam Wright" size="lg" />
            <Avatar name="Olu Ade" size="xl" status="offline" />
          </div>
        </Section>

        <Section title="Modal & dropdown">
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => setModalOpen(true)}>Open modal</Button>
            <Dropdown
              align="left"
              trigger={({ toggle, open }) => (
                <Button variant="secondary" onClick={toggle} aria-expanded={open}>Open dropdown</Button>
              )}
            >
              <DropdownItem icon={UserPlus}>Add employee</DropdownItem>
              <DropdownItem icon={Trash2} danger>Remove</DropdownItem>
            </Dropdown>
          </div>
        </Section>

        <div>
          <h3 className="mb-3 text-base font-semibold">Data table</h3>
          <DataTable columns={columns} rows={sampleRows} />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Section title="Loading">
            <Loading />
            <div className="space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </Section>
          <Section title="Empty state">
            <EmptyState title="No employees yet" description="Add your first employee to get started." action={<Button size="sm" leftIcon={Plus}>Add employee</Button>} />
          </Section>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Invite employee"
        description="Send an invitation to join PeopleHub."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={() => setModalOpen(false)}>Send invite</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Email" leftIcon={Mail} placeholder="name@company.com" />
          <Select label="Role" options={['Employee', 'Manager', 'Admin']} />
        </div>
      </Modal>
    </>
  )
}
