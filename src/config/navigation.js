import { LayoutDashboard, Users, Building2, Network, Sparkles, Settings } from 'lucide-react'

/** Single source of truth for sidebar items and header titles. */
export const mainNav = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard, end: true },
  { label: 'Employees', path: '/employees', icon: Users },
  { label: 'Departments', path: '/departments', icon: Building2 },
  { label: 'Org chart', path: '/org-chart', icon: Network },
  { label: 'AI Assistant', path: '/ai-assistant', icon: Sparkles, badge: 'New' },
]

export const secondaryNav = [{ label: 'Settings', path: '/settings', icon: Settings }]

/**
 * Breadcrumb trail for a pathname. `lookup` resolves record names so detail
 * pages show "Employees › Ananya Iyer" instead of an ID.
 * Returns [{ label, to?, title? }]; the last item is the current page (no `to`);
 * `title` overrides the browser tab title when the label alone is too short.
 */
export function getBreadcrumbs(pathname, { getEmployee, getDepartment } = {}) {
  const parts = pathname.split('/').filter(Boolean)
  const [section, id, action] = parts

  if (parts.length === 0) return [{ label: 'Dashboard' }]

  if (section === 'employees') {
    const root = { label: 'Employees', to: '/employees' }
    if (!id) return [{ label: 'Employees' }]
    if (id === 'new' && !action) return [root, { label: 'Add employee' }]
    const employee = getEmployee?.(id)
    const name = employee ? `${employee.firstName} ${employee.lastName}` : id
    if (!action) return [root, { label: name }]
    if (action === 'edit') return [root, { label: name, to: `/employees/${id}` }, { label: 'Edit', title: `Edit ${name}` }]
  }

  if (section === 'departments') {
    if (!id) return [{ label: 'Departments' }]
    if (!action) return [{ label: 'Departments', to: '/departments' }, { label: getDepartment?.(id)?.name ?? id }]
  }

  const single = { 'org-chart': 'Org chart', 'ai-assistant': 'AI Assistant', settings: 'Settings', 'design-system': 'Design system' }
  if (parts.length === 1 && single[section]) return [{ label: single[section] }]

  return [{ label: 'Page not found' }]
}
