import { Fragment } from 'react'

/** Render **bold** segments within a line. */
function inline(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} className="font-semibold text-fg">{part.slice(2, -2)}</strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )
}

/** Markdown-lite: paragraphs, "- " bullet lists and **bold**. */
export default function TextBlock({ text }) {
  const lines = text.split('\n')
  const out = []
  let bullets = []
  const flush = () => {
    if (bullets.length) {
      out.push(
        <ul key={`ul-${out.length}`} className="ml-4 list-disc space-y-1 marker:text-fg-subtle">
          {bullets.map((b, i) => <li key={i}>{inline(b)}</li>)}
        </ul>,
      )
      bullets = []
    }
  }
  lines.forEach((line, i) => {
    if (line.startsWith('- ')) bullets.push(line.slice(2))
    else {
      flush()
      if (line.trim()) out.push(<p key={`p-${i}`}>{inline(line)}</p>)
    }
  })
  flush()
  return <div className="space-y-2 text-sm leading-relaxed text-fg">{out}</div>
}
