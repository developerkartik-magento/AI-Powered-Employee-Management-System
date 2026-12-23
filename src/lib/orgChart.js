/**
 * Reporting-structure helpers, all derived from each employee's `managerId`.
 * Used by the Org Chart page, employee profiles and the employee form.
 */
import { fullName } from './format.js'

const byName = (a, b) => fullName(a).localeCompare(fullName(b))

/** Map of managerId -> direct reports (sorted by name). */
export function getReportsIndex(employees) {
  const ids = new Set(employees.map((e) => e.id))
  const index = new Map()
  for (const e of employees) {
    // A manager that no longer exists makes the employee a top-level node.
    const key = e.managerId && ids.has(e.managerId) && e.managerId !== e.id ? e.managerId : null
    if (!index.has(key)) index.set(key, [])
    index.get(key).push(e)
  }
  for (const list of index.values()) list.sort(byName)
  return index
}

/**
 * Tree of { employee, children, directCount, totalCount, depth }.
 * Roots are people with no (valid) manager. Guards against reporting loops.
 */
export function buildOrgTree(employees) {
  const index = getReportsIndex(employees)
  const seen = new Set()
  const build = (employee, depth) => {
    seen.add(employee.id)
    const children = (index.get(employee.id) ?? []).filter((c) => !seen.has(c.id)).map((c) => build(c, depth + 1))
    const totalCount = children.reduce((sum, c) => sum + 1 + c.totalCount, 0)
    return { employee, children, directCount: children.length, totalCount, depth }
  }
  const roots = (index.get(null) ?? []).map((e) => build(e, 0))
  // Anyone left over is stuck in a loop (A reports to B, B reports to A): show them as roots.
  for (const e of employees) if (!seen.has(e.id)) roots.push(build(e, 0))
  return roots
}

/** Managers above an employee, top-most first: [CEO, …, direct manager]. */
export function getReportingChain(employee, getEmployee) {
  const chain = []
  const visited = new Set([employee.id])
  let current = employee.managerId ? getEmployee(employee.managerId) : null
  while (current && !visited.has(current.id)) {
    chain.unshift(current)
    visited.add(current.id)
    current = current.managerId ? getEmployee(current.managerId) : null
  }
  return chain
}

/** IDs of everyone who reports to `id`, directly or indirectly. */
export function getAllReportIds(id, employees) {
  const index = getReportsIndex(employees)
  const result = new Set()
  const stack = [...(index.get(id) ?? [])]
  while (stack.length) {
    const e = stack.pop()
    if (result.has(e.id) || e.id === id) continue
    result.add(e.id)
    stack.push(...(index.get(e.id) ?? []))
  }
  return result
}

/** Headline numbers for the org chart. */
export function getOrgStats(tree) {
  let people = 0
  let managers = 0
  let depth = 0
  const walk = (node) => {
    people += 1
    if (node.children.length) managers += 1
    depth = Math.max(depth, node.depth + 1)
    node.children.forEach(walk)
  }
  tree.forEach(walk)
  return { people, managers, levels: depth, topLevel: tree.length }
}
