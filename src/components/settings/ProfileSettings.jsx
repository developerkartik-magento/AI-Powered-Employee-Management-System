import { useState } from 'react'
import { Building, Mail, Save, User } from 'lucide-react'
import { Avatar, Button, Card, CardContent, CardFooter, CardHeader, Input, Select, useToast } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { HR_ROLES } from '@/services/authService'
import { validateProfile } from '@/lib/authValidation'
import { formatDate } from '@/lib/format'

export default function ProfileSettings() {
  const { user, updateProfile } = useAuth()
  const toast = useToast()
  const saved = { name: user.name, organization: user.organization ?? '', role: user.role }
  const [values, setValues] = useState(saved)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const dirty = Object.keys(saved).some((k) => values[k] !== saved[k])

  const set = (field) => (e) => {
    const next = { ...values, [field]: e.target.value }
    setValues(next)
    if (Object.keys(errors).length) setErrors(validateProfile(next))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = validateProfile(values)
    setErrors(found)
    if (Object.keys(found).length) return
    setSaving(true)
    try {
      const u = await updateProfile(values)
      setValues({ name: u.name, organization: u.organization, role: u.role })
      toast.success('Profile updated', 'Your details have been saved.')
    } catch (err) {
      if (err.details) setErrors(err.details)
      toast.error('Could not save profile', err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card as="section" aria-labelledby="profile-heading">
      <form onSubmit={handleSubmit} noValidate>
        <CardHeader title={<span id="profile-heading">Profile</span>} description="How you appear across PeopleHub." />
        <CardContent className="space-y-5">
          <div className="flex items-center gap-4">
            <Avatar name={values.name || user.name} size="lg" />
            <div className="min-w-0">
              <p className="truncate font-medium text-fg">{user.name}</p>
              <p className="truncate text-sm text-fg-muted">{user.email}</p>
              {user.createdAt && <p className="text-xs text-fg-subtle">Member since {formatDate(user.createdAt)}</p>}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Full name" name="name" leftIcon={User} autoComplete="name" required value={values.name} onChange={set('name')} error={errors.name} />
            <Input label="Work email" name="email" leftIcon={Mail} value={user.email} disabled hint="Your sign-in email can't be changed." />
            <Input
              label="Organization"
              name="organization"
              leftIcon={Building}
              autoComplete="organization"
              required
              value={values.organization}
              onChange={set('organization')}
              error={errors.organization}
            />
            <Select label="Role" name="role" options={HR_ROLES} required value={values.role} onChange={set('role')} error={errors.role} />
          </div>
        </CardContent>
        <CardFooter>
          <Button variant="secondary" disabled={!dirty} onClick={() => { setValues(saved); setErrors({}) }}>
            Cancel
          </Button>
          <Button type="submit" leftIcon={Save} loading={saving} disabled={!dirty}>
            Save changes
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
