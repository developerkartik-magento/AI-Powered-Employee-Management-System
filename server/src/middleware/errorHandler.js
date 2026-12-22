import { config } from '../config/env.js'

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
export function errorHandler(err, req, res, next) {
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
