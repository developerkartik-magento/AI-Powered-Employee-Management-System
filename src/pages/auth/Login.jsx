import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AlertCircle, LogIn, Mail, UserRound } from 'lucide-react'
import { Button, Checkbox, Input, PasswordInput } from '@/components/ui'
import AuthLayout from '@/components/auth/AuthLayout'
import { useAuth } from '@/context/AuthContext'
import { validateLogin } from '@/lib/authValidation'
import { DEMO_ACCOUNT, DEMO_ACCOUNT_ENABLED } from '@/data/demoAccount'

export default function Login() {
  const { login } = useAuth()
  const location = useLocation()
  const [values, setValues] = useState({ email: location.state?.email ?? '', password: '', remember: true })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setValues((v) => ({ ...v, [field]: value }))
    setFormError('')
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }))
  }

  const fillDemoAccount = () => {
    setValues((v) => ({ ...v, email: DEMO_ACCOUNT.email, password: DEMO_ACCOUNT.password }))
    setErrors({})
    setFormError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = validateLogin(values)
    setErrors(found)
    if (Object.keys(found).length) return
    setLoading(true)
    try {
      await login(values) // PublicOnly redirects once the user is set
    } catch (err) {
      setFormError(err.message)
      setValues((v) => ({ ...v, password: '' }))
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Sign in to PeopleHub"
      description="Welcome back. Enter your HR account details to continue."
      footer={
        <>
          New to PeopleHub?{' '}
          <Link to="/register" state={location.state} className="font-medium text-accent hover:text-primary-700">
            Create an HR account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {formError && (
          <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {formError}
          </div>
        )}
        <Input
          label="Work email"
          type="email"
          name="email"
          autoComplete="email"
          leftIcon={Mail}
          placeholder="you@company.com"
          value={values.email}
          onChange={set('email')}
          error={errors.email}
          autoFocus
        />
        <PasswordInput
          label="Password"
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={values.password}
          onChange={set('password')}
          error={errors.password}
        />
        <Checkbox label="Keep me signed in for 7 days" checked={values.remember} onChange={set('remember')} />
        <Button type="submit" size="lg" className="w-full" loading={loading} leftIcon={LogIn}>
          Sign in
        </Button>
      </form>

      {DEMO_ACCOUNT_ENABLED && (
        <div className="mt-6 rounded-lg border border-dashed border-border-strong bg-surface p-4">
          <div className="flex items-start gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-50 text-accent">
              <UserRound className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-fg">Try the demo HR account</p>
              <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs">
                <dt className="text-fg-muted">Email</dt>
                <dd className="truncate font-mono text-fg">{DEMO_ACCOUNT.email}</dd>
                <dt className="text-fg-muted">Password</dt>
                <dd className="font-mono text-fg">{DEMO_ACCOUNT.password}</dd>
              </dl>
            </div>
          </div>
          <Button variant="secondary" size="sm" className="mt-3 w-full" onClick={fillDemoAccount}>
            Use demo account
          </Button>
        </div>
      )}
    </AuthLayout>
  )
}
