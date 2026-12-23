// Seed employee dataset (32 records). The server loads it into the
// database (server/src/services/demoData.js); after that, the database is the source of truth.
//
// Tuple: [id, firstName, lastName, designation, department, location, joiningDate, managerId, status, phone]
const rows = [
  ['EMP-1001', 'Rebecca', 'Thompson', 'Chief Operating Officer', 'Operations', 'Singapore', '2019-03-04', null, 'Active', '+65 8123 4501'],
  ['EMP-1002', 'Priya', 'Sharma', 'VP of Engineering', 'Engineering', 'Bengaluru', '2019-06-17', 'EMP-1001', 'Active', '+91 98450 11002'],
  ['EMP-1003', 'Daniel', 'Kim', 'Head of People', 'Human Resources', 'Mumbai', '2019-09-02', 'EMP-1001', 'Active', '+91 98200 11003'],
  ['EMP-1004', 'Maria', 'Lopez', 'Finance Director', 'Finance', 'London', '2020-01-13', 'EMP-1001', 'Active', '+44 7700 900104'],
  ['EMP-1005', 'Samuel', 'Wright', 'Marketing Director', 'Marketing', 'New York', '2020-04-06', 'EMP-1001', 'Active', '+1 212 555 0105'],
  ['EMP-1006', 'Ananya', 'Iyer', 'Engineering Manager', 'Engineering', 'Bengaluru', '2020-08-24', 'EMP-1002', 'Active', '+91 98450 11006'],
  ['EMP-1007', 'Rahul', 'Verma', 'Senior Software Engineer', 'Engineering', 'Hyderabad', '2021-02-15', 'EMP-1006', 'Active', '+91 98490 11007'],
  ['EMP-1008', 'Emily', 'Chen', 'Senior Software Engineer', 'Engineering', 'Remote', '2021-05-10', 'EMP-1006', 'On Leave', '+1 415 555 0108'],
  ['EMP-1009', 'Oluwaseun', 'Adeyemi', 'DevOps Engineer', 'Engineering', 'London', '2021-09-06', 'EMP-1002', 'Active', '+44 7700 900109'],
  ['EMP-1010', 'Sofia', 'Rossi', 'Product Designer', 'Engineering', 'Remote', '2022-01-10', 'EMP-1002', 'Active', '+39 320 555 0110'],
  ['EMP-1011', 'Karthik', 'Nair', 'Software Engineer', 'Engineering', 'Bengaluru', '2022-03-21', 'EMP-1006', 'Active', '+91 98450 11011'],
  ['EMP-1012', 'Hannah', 'Becker', 'QA Engineer', 'Engineering', 'Remote', '2022-07-04', 'EMP-1006', 'Inactive', '+49 151 555 0112'],
  ['EMP-1013', 'Arjun', 'Mehta', 'Software Engineer', 'Engineering', 'Hyderabad', '2023-02-13', 'EMP-1006', 'Active', '+91 98490 11013'],
  ['EMP-1014', 'Grace', 'Okafor', 'HR Business Partner', 'Human Resources', 'London', '2021-04-12', 'EMP-1003', 'Active', '+44 7700 900114'],
  ['EMP-1015', 'Neha', 'Gupta', 'Talent Acquisition Specialist', 'Human Resources', 'Mumbai', '2022-05-16', 'EMP-1003', 'Active', '+91 98200 11015'],
  ['EMP-1016', 'Lucas', 'Martin', 'HR Generalist', 'Human Resources', 'Singapore', '2023-06-05', 'EMP-1003', 'On Leave', '+65 8123 4516'],
  ['EMP-1017', 'Fatima', 'Khan', 'Payroll Specialist', 'Finance', 'Mumbai', '2021-07-19', 'EMP-1004', 'Active', '+91 98200 11017'],
  ['EMP-1018', 'James', 'Wilson', 'Financial Analyst', 'Finance', 'London', '2022-10-03', 'EMP-1004', 'Active', '+44 7700 900118'],
  ['EMP-1019', 'Mei', 'Tanaka', 'Accountant', 'Finance', 'Singapore', '2023-09-11', 'EMP-1004', 'Inactive', '+65 8123 4519'],
  ['EMP-1020', 'Olivia', 'Brown', 'Content Marketing Manager', 'Marketing', 'New York', '2021-11-08', 'EMP-1005', 'Active', '+1 212 555 0120'],
  ['EMP-1021', 'Vikram', 'Singh', 'Performance Marketing Lead', 'Marketing', 'Mumbai', '2022-08-29', 'EMP-1005', 'Active', '+91 98200 11021'],
  ['EMP-1022', 'Chloe', 'Dubois', 'Brand Designer', 'Marketing', 'Remote', '2023-04-17', 'EMP-1005', 'Active', '+33 6 55 50 01 22'],
  ['EMP-1023', 'Ethan', 'Clark', 'Operations Manager', 'Operations', 'New York', '2020-11-16', 'EMP-1001', 'Active', '+1 212 555 0123'],
  ['EMP-1024', 'Aisha', 'Rahman', 'IT Support Specialist', 'Operations', 'Singapore', '2022-02-07', 'EMP-1023', 'Active', '+65 8123 4524'],
  ['EMP-1025', 'Diego', 'Fernandez', 'Procurement Analyst', 'Operations', 'Remote', '2023-11-20', 'EMP-1023', 'Inactive', '+34 612 555 125'],
  ['EMP-1026', 'Ishita', 'Bose', 'Frontend Engineer', 'Engineering', 'Bengaluru', '2026-01-12', 'EMP-1006', 'Active', '+91 98450 11026'],
  ['EMP-1027', 'Noah', 'Anderson', 'Backend Engineer', 'Engineering', 'Remote', '2026-03-02', 'EMP-1006', 'Active', '+1 646 555 0127'],
  ['EMP-1028', 'Zara', 'Ali', 'Recruiter', 'Human Resources', 'Hyderabad', '2026-04-20', 'EMP-1003', 'Active', '+91 98490 11028'],
  ['EMP-1029', 'Liam', 'Murphy', 'Financial Analyst', 'Finance', 'London', '2026-06-08', 'EMP-1004', 'Active', '+44 7700 900129'],
  ['EMP-1030', 'Sneha', 'Reddy', 'Social Media Specialist', 'Marketing', 'Hyderabad', '2026-08-17', 'EMP-1005', 'On Leave', '+91 98490 11030'],
  ['EMP-1031', 'Tomás', 'Silva', 'Data Engineer', 'Engineering', 'Remote', '2026-10-05', 'EMP-1002', 'Active', '+351 912 555 131'],
  ['EMP-1032', 'Riya', 'Kapoor', 'Operations Coordinator', 'Operations', 'Mumbai', '2026-11-23', 'EMP-1023', 'Active', '+91 98200 11032'],
]

// Total professional experience (years) and key skills, by employee id.
const profile = {
  'EMP-1001': [18, ['Operations Strategy', 'Leadership', 'Budgeting']],
  'EMP-1002': [15, ['System Design', 'React', 'Node.js', 'Leadership']],
  'EMP-1003': [12, ['Talent Management', 'Employee Relations', 'HR Policy']],
  'EMP-1004': [14, ['Financial Planning', 'Accounting', 'Excel']],
  'EMP-1005': [11, ['Brand Strategy', 'Demand Generation', 'Analytics']],
  'EMP-1006': [10, ['React', 'Node.js', 'TypeScript', 'Team Leadership']],
  'EMP-1007': [7, ['React', 'TypeScript', 'GraphQL']],
  'EMP-1008': [8, ['React', 'Next.js', 'CSS']],
  'EMP-1009': [6, ['AWS', 'Kubernetes', 'Terraform']],
  'EMP-1010': [5, ['Figma', 'UX Research', 'Prototyping']],
  'EMP-1011': [4, ['React', 'JavaScript', 'Tailwind CSS']],
  'EMP-1012': [5, ['Cypress', 'Playwright', 'Test Automation']],
  'EMP-1013': [3, ['Java', 'Spring Boot', 'PostgreSQL']],
  'EMP-1014': [9, ['Employee Relations', 'Performance Management']],
  'EMP-1015': [4, ['Recruiting', 'Sourcing', 'Employer Branding']],
  'EMP-1016': [3, ['HR Operations', 'Onboarding']],
  'EMP-1017': [6, ['Payroll', 'Compliance', 'Excel']],
  'EMP-1018': [4, ['Financial Modeling', 'SQL', 'Power BI']],
  'EMP-1019': [2, ['Accounting', 'Reconciliation']],
  'EMP-1020': [8, ['Content Strategy', 'SEO', 'Copywriting']],
  'EMP-1021': [7, ['Google Ads', 'Analytics', 'SEO']],
  'EMP-1022': [5, ['Figma', 'Illustration', 'Brand Design']],
  'EMP-1023': [11, ['Operations Management', 'Vendor Management']],
  'EMP-1024': [4, ['IT Support', 'Networking', 'Microsoft 365']],
  'EMP-1025': [3, ['Procurement', 'Excel']],
  'EMP-1026': [2, ['React', 'JavaScript', 'CSS']],
  'EMP-1027': [6, ['Node.js', 'PostgreSQL', 'Python']],
  'EMP-1028': [2, ['Recruiting', 'Interviewing']],
  'EMP-1029': [3, ['Financial Analysis', 'Excel', 'SQL']],
  'EMP-1030': [3, ['Social Media', 'Content Creation']],
  'EMP-1031': [5, ['Python', 'Spark', 'SQL', 'React']],
  'EMP-1032': [1, ['Scheduling', 'Logistics']],
}

function toEmail(first, last) {
  const clean = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  return `${clean(first)}.${clean(last)}@peoplehub.io`
}

export const seedEmployees = rows.map(
  ([id, firstName, lastName, designation, department, location, joiningDate, managerId, status, phone]) => ({
    id,
    firstName,
    lastName,
    email: toEmail(firstName, lastName),
    phone,
    designation,
    department,
    location,
    joiningDate,
    managerId,
    status,
    experienceYears: profile[id]?.[0] ?? null,
    skills: profile[id]?.[1] ?? [],
  }),
)
