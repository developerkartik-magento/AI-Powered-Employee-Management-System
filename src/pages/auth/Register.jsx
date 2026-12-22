import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AlertCircle, Briefcase, Building, Mail, User, UserPlus } from 'lucide-react'
import { Button, Input, PasswordInput, Select, useToast } from '@/components/ui'
import AuthLayout from '@/components/auth/AuthLayout'
import PasswordStrength from '@/components/auth/PasswordStrength'
import { useAuth } from '@/context/AuthContext'
import { HR_ROLES } from '@/services/authService'
import { validateRegistration } from '@/lib/authValidation'

const initial = { name: '', email: '', organization: '', role: 'HR Administrator', password: '', confirmPassword: '' }

export default function Register() {
  const { register } = useAuth()
  const toast = useToast()
  const location = useLocation()
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (field) => (e) => {
    const next = { ...values, [field]: e.target.value }
    setValues(next)
    setFormError('')
    if (submitted) setErrors(validateRegistration(next))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitted(true)
    const found = validateRegistration(values)
    setErrors(found)
    if (Object.keys(found).length) {
      document.querySelector(`[name="${Object.keys(found)[0]}"]`)?.focus()
      return
    }
    setLoading(true)
    try {
      const user = await register(values)
      toast.success('Account created', `Welcome to PeopleHub, ${user.name.split(' ')[0]}!`)
    } catch (err) {
      if (err.details) setErrors(err.details)
      setFormError(err.message)
      setLoading(false)
    }
  }

  const field = (name) => ({ name, value: values[name], onChange: set(name), error: errors[name] })

  return (
    <AuthLayout
      title="Create your HR account"
      description="Register as an HR professional to manage your organization's people."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" state={location.state} className="font-medium text-accent hover:text-primary-700">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && (
          <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>
              {formError}{' '}
              {formError.includes('already exists') && (
                <Link to="/login" state={{ ...location.state, email: values.email }} className="font-medium underline">
                  Sign in instead
                </Link>
              )}
            </span>
          </div>
        )}
        <Input label="Full name" leftIcon={User} autoComplete="name" placeholder="Jane Doe" required autoFocus {...field('name')} />
        <Input label="Work email" type="email" leftIcon={Mail} autoComplete="email" placeholder="jane@company.com" required {...field('email')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Organization" leftIcon={Building} autoComplete="organization" placeholder="Acme Inc." required {...field('organization')} />
          <Select label="Your role" options={HR_ROLES} required {...field('role')} />
        </div>
        <div>
          <PasswordInput
            label="Password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            hint="Use 8+ characters with letters and numbers."
            required
            {...field('password')}
          />
          <PasswordStrength password={values.password} />
        </div>
        <PasswordInput label="Confirm password" autoComplete="new-password" placeholder="Re-enter your password" required {...field('confirmPassword')} />
        <Button type="submit" size="lg" className="w-full" loading={loading} leftIcon={UserPlus}>
          Create account
        </Button>
        <p className="flex items-center justify-center gap-1.5 text-xs text-fg-subtle">
          <Briefcase className="size-3.5" aria-hidden="true" /> HR accounts get full access to employees, departments and the assistant.
        </p>
      </form>
    </AuthLayout>
  )
}
