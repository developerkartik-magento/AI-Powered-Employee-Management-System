import { BLOCK } from '@/ai/types'
import TextBlock from './TextBlock'
import EmployeeResultsBlock from './EmployeeResultsBlock'
import CountSummaryBlock from './CountSummaryBlock'
import DepartmentSummaryBlock from './DepartmentSummaryBlock'
import SuggestionsBlock from './SuggestionsBlock'

/** Maps an assistant reply block to its UI component. Unknown types are skipped. */
export default function BlockRenderer({ block, onPrompt, busy }) {
  switch (block.type) {
    case BLOCK.TEXT:
      return <TextBlock text={block.text} />
    case BLOCK.EMPLOYEE_RESULTS:
      return <EmployeeResultsBlock {...block} />
    case BLOCK.COUNT_SUMMARY:
      return <CountSummaryBlock {...block} />
    case BLOCK.DEPARTMENT_SUMMARY:
      return <DepartmentSummaryBlock {...block} />
    case BLOCK.SUGGESTIONS:
      return <SuggestionsBlock prompts={block.prompts} onSelect={onPrompt} disabled={busy} />
    default:
      return null
  }
}
