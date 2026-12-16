import { LayoutDashboard, Users, Building2, Sparkles, Settings } from 'lucide-react'

/** Single source of truth for sidebar items and header titles. */
export const mainNav = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard, end: true },
  { label: 'Employees', path: '/employees', icon: Users },
  { label: 'Departments', path: '/departments', icon: Building2 },
  { label: 'AI Assistant', path: '/ai-assistant', icon: Sparkles, badge: 'New' },
]

export const secondaryNav = [{ label: 'Settings', path: '/settings', icon: Settings }]

const allNav = [...mainNav, ...secondaryNav]

/** Resolve the page title for a pathname (exact match, then longest prefix). */
export function getPageTitle(pathname) {
  const exact = allNav.find((item) => item.path === pathname)
  if (exact) return exact.label
  const prefix = allNav
    .filter((item) => item.path !== '/' && pathname.startsWith(item.path))
    .sort((a, b) => b.path.length - a.path.length)[0]
  return prefix?.label ?? 'PeopleHub'
}
