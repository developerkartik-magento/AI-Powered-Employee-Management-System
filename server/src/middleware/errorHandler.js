import { config } from '../config/env.js'
import { HttpError } from '../lib/httpError.js'

// Database rules that catch two people changing the same thing at once.
const DB_ERRORS = {
  P2002: [409, 'Someone just saved a record with the same ID, email or name. Refresh and try again.'],
  P2003: [409, 'This record is linked to something that just changed. Refresh and try again.'],
  P1008: [503, 'The server is busy. Please try again.'],
  P2028: [503, 'The server is busy. Please try again.'],
  P2025: [404, 'This record no longer exists. Refresh and try again.'],
}

/** 404 for any /api route that doesn't exist. */
export function notFound(req, res) {
  res.status(404).json({ error: { message: `No API route for ${req.method} ${req.originalUrl}` } })
}

/**
 * Last stop for every error. Known errors (HttpError, bad JSON) keep their
 * status and message; anything unexpected becomes a generic 500 so internal
 * details (stack traces, SQL) never reach the browser.
 */
// eslint-disable-next-line no-unused-vars -- Express needs all four arguments to treat this as an error handler
export function errorHandler(error, req, res, next) {
  const known = DB_ERRORS[error.code]
  const err = known ? new HttpError(...known) : error
  const status = err.status ?? err.statusCode ?? 500
  if (status >= 500) console.error(err)
  const message = status >= 500 ? 'Something went wrong on the server.' : err.message
  res.status(status).json({
    error: {
      message,
      ...(err.details && { details: err.details }),
      ...(!config.isProduction && status >= 500 && { debug: err.message }),
    },
  })
}
