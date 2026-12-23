/**
 * Tool registry. `getToolDefinitions()` returns the Claude tool-use format
 * ({ name, description, input_schema }) so the same list can be sent to the
 * Messages API / Agent SDK later. `executeTool()` runs a tool in the
 * browser with data from the PeopleHub API; it returns a promise.
 */
import { countEmployeesTool, getEmployeeDetailsTool, searchEmployeesTool } from './employeeTools'
import { getDepartmentSummaryTool } from './departmentTools'

const tools = [searchEmployeesTool, getEmployeeDetailsTool, countEmployeesTool, getDepartmentSummaryTool]
const registry = new Map(tools.map((t) => [t.name, t]))

export function getToolDefinitions() {
  return tools.map(({ name, description, input_schema }) => ({ name, description, input_schema }))
}

export function executeTool(name, input = {}) {
  const tool = registry.get(name)
  if (!tool) throw new Error(`Unknown tool: ${name}`)
  return tool.run(input)
}
