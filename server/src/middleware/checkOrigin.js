import { config } from '../config/env.js'
import { HttpError } from '../lib/httpError.js'

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

/**
 * Second layer of CSRF protection (the first is the SameSite cookie): a
 * request that changes data and comes from a web page must come from our
 * frontend. Browsers always send the Origin header on such requests, and a
 * page can't fake it. Tools like curl send no Origin and are allowed.
 */
export function checkOrigin(req, res, next) {
  const origin = req.get('origin')
  if (SAFE_METHODS.has(req.method) || !origin || origin === config.clientOrigin) return next()
  next(new HttpError(403, 'This request came from a site that is not allowed to use the PeopleHub API.'))
}
