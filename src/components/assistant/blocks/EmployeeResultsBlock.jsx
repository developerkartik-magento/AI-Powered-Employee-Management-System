import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, SearchX } from 'lucide-react'
import { Button, EmptyState } from '@/components/ui'
import EmployeeResultCard from './EmployeeResultCard'

const INITIAL = 6

export default function EmployeeResultsBlock({ employees, total, highlightSkill, link, emptyHint }) {
  const [expanded, setExpanded] = useState(false)

  if (!employees.length) {
    return (
      <div className="rounded-lg border border-dashed border-border-strong">
        <EmptyState icon={SearchX} title="No matching employees" description={emptyHint} className="py-8" />
      </div>
    )
  }

  const shown = expanded ? employees : employees.slice(0, INITIAL)
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-3">
        {shown.map((e) => (
          <EmployeeResultCard key={e.id} employee={e} highlightSkill={highlightSkill} />
        ))}
      </div>
      {(employees.length > INITIAL || link) && (
        <div className="flex flex-wrap items-center gap-3">
          {employees.length > INITIAL && (
            <Button variant="secondary" size="sm" onClick={() => setExpanded((x) => !x)}>
              {expanded ? 'Show fewer' : `Show all ${total}`}
            </Button>
          )}
          {link && (
            <Link to={link} className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:text-primary-700">
              Open in employee directory <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
