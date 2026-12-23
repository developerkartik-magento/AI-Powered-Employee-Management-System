/**
 * Mock assistant provider: a deterministic "agent" that plans tool calls from
 * the question, runs the local tools, then composes structured blocks.
 * It follows the same contract a Claude-backed provider will:
 *   reply({ messages, onEvent, signal }) -> Promise<AssistantReply>
 */
import { aiConfig } from '../config'
import { BLOCK } from '../types'
import { executeTool } from '../tools'
import { SUGGESTED_PROMPTS } from '../suggestedPrompts'
import { understand } from './nlu'

const sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => {
      clearTimeout(t)
      reject(new DOMException('Aborted', 'AbortError'))
    })
  })

const randomDelay = () => {
  const [min, max] = aiConfig.mockLatency
  return min + Math.random() * (max - min)
}

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** Build a directory link for filters the Employees page understands. */
function directoryLink(f) {
  const p = new URLSearchParams()
  if (f.department) p.set('department', f.department)
  if (f.status) p.set('status', f.status)
  if (f.query) p.set('q', f.query)
  const qs = p.toString()
  // Only link when every active filter is representable in the directory.
  const unsupported = f.skill || f.location || f.minExperience != null || f.designation
  return qs && !unsupported ? `/employees?${qs}` : null
}

function describeFilters(f, nlu) {
  const parts = []
  if (f.status) parts.push(f.status === 'On Leave' ? 'currently on leave' : `with ${f.status.toLowerCase()} status`)
  if (f.department) parts.push(`in ${f.department}`)
  if (f.location) {
    const alias = nlu.locationSaid && nlu.locationSaid.toLowerCase() !== f.location.toLowerCase()
    parts.push(`based in ${f.location}${alias ? ` (${nlu.locationSaid[0].toUpperCase()}${nlu.locationSaid.slice(1)})` : ''}`)
  }
  if (f.skill) parts.push(`skilled in ${f.skill}`)
  if (f.minExperience != null) parts.push(`with more than ${f.minExperience} years of experience`)
  return parts.join(' ')
}

const article = (word) => (/^[aeiou]/i.test(word) ? 'an' : 'a')

function filtersFrom(nlu) {
  const f = {}
  if (nlu.department) f.department = nlu.department
  if (nlu.location) f.location = nlu.location
  if (nlu.status) f.status = nlu.status
  if (nlu.skill) f.skill = nlu.skill
  if (nlu.minExperience != null) f.minExperience = nlu.minExperience
  // Role words ("engineers") only narrow results when they aren't the department itself.
  if (nlu.role && !(nlu.role === 'Engineer' && f.department === 'Engineering') && !nlu.skill) f.designation = nlu.role
  return f
}

const followUps = (exclude) =>
  SUGGESTED_PROMPTS.map((p) => p.text)
    .filter((t) => t.toLowerCase() !== exclude.toLowerCase())
    .slice(0, 3)

/** Decide which tools to call. Returns { intent, calls: [{ name, input }] }. */
function plan(nlu) {
  const t = nlu.text
  if (!t || /^(hi|hello|hey|help|what can you do)\b/.test(t)) return { intent: 'help', calls: [] }
  if (/simulate (an )?error|test error/.test(t)) return { intent: 'error', calls: [] }
  if (/(which|what) department.*(most|largest|biggest|highest)|(largest|biggest) department|department with the most/.test(t)) {
    return { intent: 'department_ranking', calls: [{ name: 'get_department_summary', input: { sortBy: 'size' } }] }
  }
  if (/(department|team)s? (summary|overview|breakdown)|(summari[sz]e|list|show)( all)? (the )?departments/.test(t)) {
    return {
      intent: 'department_summary',
      calls: [{ name: 'get_department_summary', input: nlu.department ? { department: nlu.department } : { sortBy: 'size' } }],
    }
  }
  const filters = filtersFrom(nlu)
  if (/\bhow many\b|\bcount\b|\bnumber of\b|\bheadcount\b/.test(t)) {
    return { intent: 'count', filters, calls: [{ name: 'count_employees', input: filters }] }
  }
  if (nlu.person && (/\bwho is\b|\bdetails?\b|\babout\b|\bprofile\b|\btell me\b/.test(t) || Object.keys(filters).length === 0)) {
    return { intent: 'details', calls: [{ name: 'get_employee_details', input: { employeeId: nlu.person.id } }] }
  }
  if (Object.keys(filters).length || /\b(show|find|list|search|who|employees?|people|staff)\b/.test(t)) {
    return { intent: 'search', filters, calls: [{ name: 'search_employees', input: filters }] }
  }
  return { intent: 'unknown', calls: [] }
}

function compose(intent, nlu, plan, results, message) {
  const blocks = []
  const text = (s) => blocks.push({ type: BLOCK.TEXT, text: s })

  switch (intent) {
    case 'help':
      text(
        "Hi! I'm the PeopleHub assistant. I can search the employee directory and summarise your workforce. Try asking:\n" +
          '- **Find** people by skill, location, department, status or experience\n' +
          '- **Count** employees, e.g. "How many employees are on leave?"\n' +
          '- **Compare** departments, e.g. "Which department has the most employees?"\n' +
          '- **Look up** someone, e.g. "Who is EMP-1002?"',
      )
      blocks.push({ type: BLOCK.SUGGESTIONS, prompts: followUps('') })
      break

    case 'department_ranking': {
      const { departments } = results[0]
      const [top, second] = departments
      if (!top) {
        text('There are no departments yet.')
        break
      }
      const listNames = (list) =>
        list.length < 2 ? list[0]?.name : `${list.slice(0, -1).map((d) => d.name).join(', ')} and ${list.at(-1).name}`
      const leaders = departments.filter((d) => d.total === top.total)
      if (leaders.length > 1) {
        text(`**${listNames(leaders)}** are tied for the most employees, with ${plural(top.total, 'person', 'people')} each.`)
      } else {
        const runnersUp = second ? departments.filter((d) => d.total === second.total) : []
        text(
          `**${top.name}** has the most employees, with **${plural(top.total, 'person', 'people')}** (${top.active} active).` +
            (runnersUp.length === 1 ? ` ${second.name} is next with ${second.total}.` : '') +
            (runnersUp.length > 1 ? ` ${listNames(runnersUp)} follow with ${second.total} each.` : ''),
        )
      }
      blocks.push({ type: BLOCK.DEPARTMENT_SUMMARY, departments, highlightCode: top.code })
      break
    }

    case 'department_summary': {
      const { departments } = results[0]
      const total = departments.reduce((s, d) => s + d.total, 0)
      text(`Here's a summary of ${plural(departments.length, 'department')} covering ${plural(total, 'employee')}.`)
      blocks.push({ type: BLOCK.DEPARTMENT_SUMMARY, departments })
      break
    }

    case 'count': {
      const r = results[0]
      const desc = describeFilters(plan.filters, nlu)
      const label = plan.filters.status ? `${plan.filters.status} employees` : 'Employees'
      text(
        `We have **${plural(r.count, 'employee')}**${desc ? ` ${desc}` : ''}` +
          (r.count !== r.outOf ? `, out of ${r.outOf} in total (${Math.round((r.count / r.outOf) * 100)}%).` : '.'),
      )
      const breakdown = plan.filters.department ? r.byStatus : r.byDepartment
      blocks.push({
        type: BLOCK.COUNT_SUMMARY,
        label,
        value: r.count,
        outOf: r.outOf,
        breakdownTitle: plan.filters.department ? 'By status' : 'By department',
        items: Object.entries(breakdown)
          .map(([name, value]) => ({ label: name, value }))
          .sort((a, b) => b.value - a.value),
        link: directoryLink(plan.filters),
      })
      break
    }

    case 'details': {
      const r = results[0]
      if (!r.found) {
        text(`I couldn't find an employee with ID **${nlu.person.id}**.`)
        break
      }
      const e = r.employee
      text(
        `**${e.name}** is ${article(e.designation)} ${e.designation} in ${e.department}, based in ${e.location}.` +
          (e.manager ? ` They report to ${e.manager}.` : '') +
          (e.experienceYears != null ? ` They have ${plural(e.experienceYears, 'year')} of experience.` : ''),
      )
      blocks.push({ type: BLOCK.EMPLOYEE_RESULTS, total: 1, employees: [e] })
      break
    }

    case 'search': {
      const r = results[0]
      const desc = describeFilters(plan.filters, nlu)
      const isDevQuery = plan.filters.skill && /\bdevelopers?\b|\bengineers?\b/.test(nlu.text)
      const noun = isDevQuery ? `${plan.filters.skill} developer` : 'employee'
      const descNoSkill = isDevQuery ? describeFilters({ ...plan.filters, skill: undefined }, nlu) : desc
      if (r.total === 0) {
        text(`I couldn't find any ${noun}s${descNoSkill ? ` ${descNoSkill}` : ''}.`)
      } else {
        text(`I found **${plural(r.total, noun)}**${descNoSkill ? ` ${descNoSkill}` : ''}.`)
      }
      blocks.push({
        type: BLOCK.EMPLOYEE_RESULTS,
        total: r.total,
        employees: r.employees,
        highlightSkill: plan.filters.skill ?? null,
        link: directoryLink(plan.filters),
        emptyHint: 'Try a broader search, or remove a filter such as location or experience.',
      })
      if (r.total === 0) blocks.push({ type: BLOCK.SUGGESTIONS, prompts: followUps(message) })
      break
    }

    default:
      text(
        "I'm not sure how to answer that yet. In this demo I can search employees, count them, and summarise departments. " +
          'Here are some things you can ask:',
      )
      blocks.push({ type: BLOCK.SUGGESTIONS, prompts: followUps('') })
  }
  return blocks
}

export async function reply({ messages, onEvent = () => {}, signal }) {
  const message = [...messages].reverse().find((m) => m.role === 'user')?.content ?? ''
  onEvent({ type: 'status', text: 'Understanding your question…' })
  await sleep(randomDelay() * 0.5, signal)

  const nlu = await understand(message)
  const p = plan(nlu)
  if (p.intent === 'error') {
    throw new Error('The assistant service is unavailable (simulated error). Please try again.')
  }

  const toolCalls = []
  const results = []
  for (const call of p.calls) {
    onEvent({ type: 'tool_start', name: call.name, input: call.input })
    const started = performance.now()
    await sleep(randomDelay(), signal)
    const result = await executeTool(call.name, call.input)
    const summary =
      result.total != null ? plural(result.total, 'match', 'matches')
      : result.count != null ? `count = ${result.count}`
      : result.departments ? plural(result.departments.length, 'department')
      : result.found === false ? 'not found' : 'ok'
    toolCalls.push({ name: call.name, input: call.input, summary, durationMs: Math.round(performance.now() - started) })
    results.push(result)
    onEvent({ type: 'tool_end', name: call.name, summary })
  }

  onEvent({ type: 'status', text: 'Writing the answer…' })
  await sleep(200, signal)
  return { blocks: compose(p.intent, nlu, p, results, message), toolCalls }
}
