import { BarChart3, ShieldCheck, Sparkles, Users } from 'lucide-react'
import Logo from '@/components/layout/Logo'
import ThemeToggle from '@/components/layout/ThemeToggle'

const highlights = [
  { icon: Users, title: 'One employee directory', text: 'Profiles, departments and reporting lines in one place.' },
  { icon: BarChart3, title: 'Live workforce insights', text: 'Headcount, growth and status at a glance.' },
  { icon: Sparkles, title: 'AI assistant', text: 'Ask questions about your people data in plain language.' },
]

/** Split layout for sign-in and registration pages. */
export default function AuthLayout({ title, description, children, footer }) {
  return (
    <div className="flex min-h-screen bg-app">
      {/* Brand panel */}
      <aside className="relative hidden w-[44%] max-w-xl flex-col justify-between overflow-hidden bg-primary-600 p-10 text-white lg:flex dark:bg-[#1e1b4b]">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/25">
            <Users className="size-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold tracking-tight">PeopleHub</span>
        </div>
        <div>
          <h2 className="text-3xl leading-tight font-semibold tracking-tight">The people platform built for HR teams.</h2>
          <ul className="mt-8 space-y-5">
            {highlights.map(({ icon: Icon, title: t, text }) => (
              <li key={t} className="flex gap-3.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/20">
                  <Icon className="size-4.5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-medium">{t}</span>
                  <span className="block text-sm text-white/75">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="flex items-center gap-2 text-xs text-white/70">
          <ShieldCheck className="size-4" aria-hidden="true" /> Demo build: accounts are stored only in this browser.
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex flex-1 flex-col">
        <div className="flex items-center justify-between px-5 py-4 sm:px-8">
          <span className="lg:invisible"><Logo /></span>
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center px-5 pb-10 sm:px-8">
          <div className="w-full max-w-md">
            <h1 className="text-2xl font-semibold tracking-tight text-fg">{title}</h1>
            {description && <p className="mt-1.5 text-sm text-fg-muted">{description}</p>}
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-6 text-center text-sm text-fg-muted">{footer}</div>}
          </div>
        </div>
      </main>
    </div>
  )
}
