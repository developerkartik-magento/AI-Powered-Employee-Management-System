import { useEffect, useState } from 'react'
import OfficeIllustration from './OfficeIllustration'

const dateFmt = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })
const timeFmt = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit' })

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="shrink-0">
      <p className="text-sm">{dateFmt.format(now)}</p>
      <p className="mt-0.5 font-display text-2xl font-semibold tabular-nums">{timeFmt.format(now)}</p>
    </div>
  )
}

export default function WelcomeBanner({ name }) {
  return (
    <section className="relative isolate flex flex-col overflow-hidden rounded-card bg-linear-to-r from-[#dbeafe] via-[#bfdbfe] to-[#60a5fa] shadow-card md:min-h-32 md:flex-row dark:from-[#172554] dark:via-[#1e3a8a] dark:to-[#2563eb]">
      <div className="flex flex-1 flex-col justify-center px-6 py-6 sm:px-8 xl:flex-initial">
        <h1 className="text-xl font-semibold tracking-tight text-[#172554] sm:text-[1.75rem] dark:text-white">
          Welcome back{name ? `, ${name}` : ''}! <span aria-hidden="true">👋</span>
        </h1>
        <p className="mt-1 text-[#1e3a8a] sm:text-base dark:text-blue-100">Let’s make work better together</p>
      </div>
      {/* Takes only the space left beside the greeting; tucks under the clock panel's rounded edge. */}
      <div className="relative -z-10 -mr-5 hidden flex-1 xl:block">
        <OfficeIllustration className="absolute inset-0 size-full mask-l-from-60%" />
      </div>
      <div className="flex items-center gap-5 bg-[#2563eb] px-6 py-4 text-white md:w-64 lg:rounded-l-2xl xl:w-auto">
        <Clock />
        <p className="hidden border-l border-white/40 pl-5 text-sm leading-relaxed xl:block">
          “Great teams
          <br />
          build great products.”
        </p>
      </div>
    </section>
  )
}
