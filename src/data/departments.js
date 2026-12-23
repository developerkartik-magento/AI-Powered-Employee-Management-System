// Seed department data. `headId` references an employee id in employees.js.
// The server loads it into the database, which is the source of truth afterwards.
export const seedDepartments = [
  {
    name: 'Engineering',
    code: 'ENG',
    headId: 'EMP-1002',
    location: 'Bengaluru',
    description: 'Builds and operates the PeopleHub product platform.',
    status: 'Active',
  },
  {
    name: 'Human Resources',
    code: 'HR',
    headId: 'EMP-1003',
    location: 'Mumbai',
    description: 'Talent acquisition, people operations and employee experience.',
    status: 'Active',
  },
  {
    name: 'Finance',
    code: 'FIN',
    headId: 'EMP-1004',
    location: 'London',
    description: 'Accounting, payroll, budgeting and financial planning.',
    status: 'Active',
  },
  {
    name: 'Marketing',
    code: 'MKT',
    headId: 'EMP-1005',
    location: 'New York',
    description: 'Brand, demand generation and product marketing.',
    status: 'Active',
  },
  {
    name: 'Operations',
    code: 'OPS',
    headId: 'EMP-1001',
    location: 'Singapore',
    description: 'Business operations, facilities, IT and vendor management.',
    status: 'Active',
  },
]
