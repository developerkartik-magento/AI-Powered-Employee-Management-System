// Shared employee domain constants.

export const EMPLOYEE_STATUSES = ['Active', 'On Leave', 'Inactive']

export const STATUS_BADGE_VARIANT = {
  Active: 'success',
  'On Leave': 'warning',
  Inactive: 'neutral',
}

// Chart colors (match the Badge colors above). CSS variables, so they adapt to dark mode.
export const STATUS_CHART_COLOR = {
  Active: 'var(--chart-status-active)',
  'On Leave': 'var(--chart-status-leave)',
  Inactive: 'var(--chart-status-inactive)',
}

export const LOCATIONS = ['Bengaluru', 'Mumbai', 'Hyderabad', 'New York', 'London', 'Singapore', 'Remote']

export const PAGE_SIZE = 10
