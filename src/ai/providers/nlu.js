/**
 * Lightweight, rule-based language understanding for the mock provider.
 * Extracts entities (skill, location, department, status, experience, person)
 * from a question using the live directory as vocabulary. A real LLM replaces
 * this whole file once the Claude provider is enabled.
 */
import { getDepartments } from '@/services/departmentService'
import { getEmployees } from '@/services/employeeService'
import { LOCATIONS } from '@/config/employee'
import { fullName } from '@/lib/format'

const NUMBER_WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, fifteen: 15, twenty: 20 }

const LOCATION_ALIASES = { bangalore: 'Bengaluru', bombay: 'Mumbai', nyc: 'New York', 'new york city': 'New York', wfh: 'Remote' }

const DEPARTMENT_ALIASES = { eng: 'Engineering', engineers: 'Engineering', hr: 'Human Resources', people: 'Human Resources', ops: 'Operations', finance: 'Finance', marketing: 'Marketing' }

const SKILL_ALIASES = { reactjs: 'React', 'react.js': 'React', node: 'Node.js', nodejs: 'Node.js', js: 'JavaScript', ts: 'TypeScript', k8s: 'Kubernetes' }

const ROLE_WORDS = { engineers: 'Engineer', engineer: 'Engineer', managers: 'Manager', manager: 'Manager', designers: 'Designer', designer: 'Designer', analysts: 'Analyst', analyst: 'Analyst', recruiters: 'Recruiter' }

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const hasWord = (text, word) => new RegExp(`(^|[^a-z0-9.])${escape(word.toLowerCase())}(?=$|[^a-z0-9])`, 'i').test(text)

function findSkill(text, employees) {
  const vocab = new Set(employees.flatMap((e) => e.skills ?? []))
  // Prefer longer skills first ("React Native" before "React", "JavaScript" before "Java").
  const sorted = [...vocab].sort((a, b) => b.length - a.length)
  const hit = sorted.find((s) => hasWord(text, s))
  if (hit) return hit
  const alias = Object.keys(SKILL_ALIASES).find((a) => hasWord(text, a))
  return alias ? SKILL_ALIASES[alias] : null
}

function findLocation(text) {
  const alias = Object.keys(LOCATION_ALIASES).find((a) => hasWord(text, a))
  if (alias) return { value: LOCATION_ALIASES[alias], said: alias }
  const loc = LOCATIONS.find((l) => hasWord(text, l))
  return loc ? { value: loc, said: loc } : null
}

function findDepartment(text, departments) {
  const byName = [...departments].sort((a, b) => b.name.length - a.name.length).find((d) => hasWord(text, d.name))
  if (byName) return byName.name
  const byCode = departments.find((d) => hasWord(text, d.code) && d.code.length > 2)
  if (byCode) return byCode.name
  const alias = Object.keys(DEPARTMENT_ALIASES).find((a) => hasWord(text, a))
  const name = alias ? DEPARTMENT_ALIASES[alias] : null
  return name && departments.some((d) => d.name === name) ? name : null
}

function findStatus(text) {
  if (/\binactive\b|\bdeactivated\b|\bformer\b/.test(text)) return 'Inactive'
  if (/\bon leave\b/.test(text)) return 'On Leave'
  if (/\bactive\b/.test(text)) return 'Active'
  return null
}

function findExperience(text) {
  const num = '(\\d+|' + Object.keys(NUMBER_WORDS).join('|') + ')'
  const m =
    text.match(new RegExp(`(?:more than|over|above|greater than|at least|minimum of|>)\\s*${num}\\+?\\s*(?:years?|yrs?)`)) ??
    text.match(new RegExp(`${num}\\+\\s*(?:years?|yrs?)`))
  if (!m) return null
  const n = NUMBER_WORDS[m[1]] ?? Number(m[1])
  // "at least 5" -> more than 4
  return /at least|minimum of|\+/.test(m[0]) ? n - 1 : n
}

function findPerson(text, employees) {
  const id = text.match(/\bemp-\d{3,6}\b/i)?.[0]?.toUpperCase()
  if (id) return employees.find((e) => e.id === id) ?? { id, missing: true }
  const full = employees.find((e) => hasWord(text, fullName(e)))
  if (full) return full
  const firstNameHits = employees.filter((e) => hasWord(text, e.firstName) && e.firstName.length > 2)
  return firstNameHits.length === 1 ? firstNameHits[0] : null
}

function findRole(text) {
  const word = Object.keys(ROLE_WORDS).find((w) => hasWord(text, w))
  return word ? ROLE_WORDS[word] : null
}

export async function understand(message) {
  const text = message.toLowerCase().trim()
  const [employees, departments] = await Promise.all([getEmployees(), getDepartments()])
  const location = findLocation(text)
  let skill = findSkill(text, employees)
  let department = findDepartment(text, departments)
  // One word can be both a department and a skill ("Finance"). It means the
  // department, unless the question is about skills.
  if (skill && skill.toLowerCase() === department?.toLowerCase()) {
    if (/\bskill(s|ed)?\b/.test(text)) department = null
    else skill = null
  }
  return {
    text,
    skill,
    location: location?.value ?? null,
    locationSaid: location?.said ?? null,
    department,
    status: findStatus(text),
    minExperience: findExperience(text),
    person: findPerson(text, employees),
    role: findRole(text),
  }
}
