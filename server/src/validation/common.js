import { HttpError } from '../lib/httpError.js'

/** Text from a request: trimmed, and '' for anything that isn't a string. */
export const text = (v) => (typeof v === 'string' ? v.trim() : '')

/** Throws a 400 listing each invalid field, if there are any. */
export function assertValid(errors) {
  if (Object.keys(errors).length) throw new HttpError(400, 'Please fix the highlighted fields.', errors)
}

/** Adds an error for text over the limit, unless the field already has one. */
export function checkLengths(errors, values, limits) {
  for (const [field, max] of Object.entries(limits)) {
    if (!errors[field] && values[field].length > max) errors[field] = `Use at most ${max} characters.`
  }
}
