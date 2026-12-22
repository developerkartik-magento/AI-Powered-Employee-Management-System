import { useState } from 'react'
import { KeyRound } from 'lucide-react'
import { Button, Card, CardContent, CardFooter, CardHeader, PasswordInput, useToast } from '@/components/ui'
import PasswordStrength from '@/components/auth/PasswordStrength'
import { useAuth } from '@/context/AuthContext'
import { validatePasswordChange } from '@/lib/authValidation'

const empty = { currentPassword: '', newPassword: '', confirmPassword: '' }

export default function PasswordSettings() {
  const { changePassword } = useAuth()
  const toast = useToast()
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const set = (field) => (e) => {
    const next = { ...values, [field]: e.target.value }
    setValues(next)
    if (Object.keys(errors).length) setErrors(validatePasswordChange(next))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = validatePasswordChange(values)
    setErrors(found)
    if (Object.keys(found).length) return
    setLoading(true)
    try {
      await changePassword(values)
      setValues(empty)
      toast.success('Password changed', 'Use your new password next time you sign in.')
    } catch (err) {
      setErrors(err.details ?? { currentPassword: err.message })
    } finally {
      setLoading(false)
    }
  }

  const field = (name) => ({ name, value: values[name], onChange: set(name), error: errors[name] })
  const hasInput = Object.values(values).some(Boolean)

  return (
    <Card as="section" aria-labelledby="password-heading">
      <form onSubmit={handleSubmit} noValidate>
        <CardHeader title={<span id="password-heading">Password</span>} description="Use at least 8 characters with letters and numbers." />
        <CardContent className="space-y-4">
          <PasswordInput label="Current password" autoComplete="current-password" required {...field('currentPassword')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <PasswordInput label="New password" autoComplete="new-password" required {...field('newPassword')} />
              <PasswordStrength password={values.newPassword} />
            </div>
            <PasswordInput label="Confirm new password" autoComplete="new-password" required {...field('confirmPassword')} />
          </div>
        </CardContent>
        <CardFooter>
          <Button type="submit" leftIcon={KeyRound} loading={loading} disabled={!hasInput}>
            Update password
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
