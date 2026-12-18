/** Quote a value for CSV, and stop spreadsheets from running text as a formula. */
function toCell(value) {
  let text = value == null ? '' : String(value)
  const isPhone = /^\+[\d\s()-]+$/.test(text)
  if (typeof value !== 'number' && /^[=+\-@\t\r]/.test(text) && !isPhone) text = `'${text}`
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

/** columns: [{ header, value: (row) => any }] */
export function toCsv(columns, rows) {
  const lines = [columns.map((c) => toCell(c.header)), ...rows.map((row) => columns.map((c) => toCell(c.value(row))))]
  return lines.map((cells) => cells.join(',')).join('\r\n')
}

export function downloadCsv(filename, csv) {
  // The byte order mark makes Excel read accented names correctly.
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
