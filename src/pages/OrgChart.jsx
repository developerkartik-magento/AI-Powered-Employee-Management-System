import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronsDownUp, ChevronsUpDown, Crown, Layers, Network, Search, SearchX, UserCog, Users, X } from 'lucide-react'
import { Button, Card, EmptyState, Input, PageHeader, Select } from '@/components/ui'
import StatCard from '@/components/dashboard/StatCard'
import OrgTreeNode from '@/components/org/OrgTreeNode'
import { useEmployees } from '@/context/EmployeeContext'
import { buildOrgTree, getOrgStats } from '@/lib/orgChart'
import { fullName } from '@/lib/format'

const DEFAULT_DEPTH = 2 // levels open on first visit

/** Every node's id, parent and depth, for expanding and filtering. */
function indexTree(tree) {
  const parent = new Map()
  const managers = []
  const shallow = []
  const walk = (node, parentId) => {
    parent.set(node.employee.id, parentId)
    if (node.children.length) {
      managers.push(node.employee.id)
      if (node.depth < DEFAULT_DEPTH) shallow.push(node.employee.id)
    }
    node.children.forEach((c) => walk(c, node.employee.id))
  }
  tree.forEach((n) => walk(n, null))
  return { parent, managers, shallow }
}

export default function OrgChart() {
  const { employees, departments } = useEmployees()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const department = params.get('department') ?? ''
  const focusId = params.get('focus')

  const tree = useMemo(() => buildOrgTree(employees), [employees])
  const stats = useMemo(() => getOrgStats(tree), [tree])
  const { parent, managers, shallow } = useMemo(() => indexTree(tree), [tree])

  const ancestorsOf = (id) => {
    const out = []
    for (let p = parent.get(id); p; p = parent.get(p)) out.push(p)
    return out
  }

  // First visit: open the top levels, plus the path to a focused person.
  const [expanded, setExpanded] = useState(() => new Set([...shallow, ...(focusId ? ancestorsOf(focusId) : [])]))

  useEffect(() => {
    if (focusId) document.getElementById(`org-${focusId}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [focusId])

  // Search / department filter: show matches plus the managers above them.
  const filtering = Boolean(query.trim() || department)
  const { matches, visible } = useMemo(() => {
    if (!filtering) return { matches: new Set(), visible: null }
    const q = query.trim().toLowerCase()
    const found = employees.filter(
      (e) =>
        (!department || e.department === department) &&
        (!q || [fullName(e), e.id, e.designation].some((v) => v.toLowerCase().includes(q))),
    )
    const show = new Set()
    for (const e of found) {
      show.add(e.id)
      for (let p = parent.get(e.id); p; p = parent.get(p)) show.add(p)
    }
    return { matches: new Set(found.map((e) => e.id)), visible: show }
  }, [filtering, query, department, employees, parent])

  const isVisible = (id) => !visible || visible.has(id)
  const isExpanded = (id) => (visible ? visible.has(id) : expanded.has(id))
  const toggle = (id) =>
    setExpanded((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const setParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    next.delete('focus')
    setParams(next, { replace: true })
  }

  const roots = tree.filter((n) => isVisible(n.employee.id))
  const highlightIds = matches

  return (
    <>
      <PageHeader
        title="Org chart"
        description="Who reports to whom across the organization. Open a person's team to see their reports."
        actions={
          <>
            <Button variant="secondary" leftIcon={ChevronsUpDown} onClick={() => setExpanded(new Set(managers))} disabled={filtering}>
              Expand all
            </Button>
            <Button variant="secondary" leftIcon={ChevronsDownUp} onClick={() => setExpanded(new Set())} disabled={filtering}>
              Collapse all
            </Button>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="People" value={stats.people} icon={Users} footnote="In the reporting structure" />
        <StatCard label="Managers" value={stats.managers} icon={UserCog} tone="info" footnote="People with direct reports" />
        <StatCard label="Reporting levels" value={stats.levels} icon={Layers} tone="success" footnote="From the top to the most junior" />
        <StatCard
          label="Top-level leaders"
          value={stats.topLevel}
          icon={Crown}
          tone="neutral"
          footnote={stats.topLevel === 1 ? fullName(tree[0].employee) : 'People with no manager'}
        />
      </div>

      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
        <Input
          leftIcon={Search}
          type="search"
          placeholder="Find a person, ID or role…"
          aria-label="Search the org chart"
          value={query}
          onChange={(e) => setParam('q', e.target.value)}
          wrapperClassName="md:w-80"
        />
        <Select
          aria-label="Filter by department"
          placeholder="All departments"
          options={departments.map((d) => d.name)}
          value={department}
          onChange={(e) => setParam('department', e.target.value)}
          wrapperClassName="md:w-52"
        />
        {filtering && (
          <Button variant="ghost" leftIcon={X} onClick={() => setParams({}, { replace: true })}>
            Clear
          </Button>
        )}
        {filtering && (
          <p className="text-sm whitespace-nowrap text-fg-muted md:ml-auto" aria-live="polite">
            {matches.size} {matches.size === 1 ? 'match' : 'matches'}, shown with their managers
          </p>
        )}
      </div>

      <Card className="p-3 sm:p-5">
        {roots.length === 0 ? (
          <EmptyState icon={filtering ? SearchX : Network} title={filtering ? 'No one matches your search' : 'No employees yet'} />
        ) : (
          <ul className="space-y-2" aria-label="Organization reporting tree">
            {roots.map((node) => (
              <OrgTreeNode
                key={node.employee.id}
                node={node}
                isExpanded={isExpanded}
                onToggle={toggle}
                isVisible={isVisible}
                highlightIds={highlightIds}
                focusId={focusId}
              />
            ))}
          </ul>
        )}
      </Card>
    </>
  )
}
