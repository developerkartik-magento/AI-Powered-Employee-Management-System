// Builds the Express app (kept separate from index.js so tests can import it
// without opening a port).
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { config } from './config/env.js'
import { requireAuth } from './middleware/auth.js'
import { checkOrigin } from './middleware/checkOrigin.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import { activitiesRouter } from './routes/activities.js'
import { authRouter } from './routes/auth.js'
import { demoRouter } from './routes/demo.js'
import { departmentsRouter } from './routes/departments.js'
import { employeesRouter } from './routes/employees.js'
import { healthRouter } from './routes/health.js'

export function createApp() {
  const app = express()

  app.disable('x-powered-by')
  app.use(helmet()) // sensible security headers
  app.use(cors({ origin: config.clientOrigin, credentials: true })) // only our frontend may call the API
  app.use(express.json({ limit: '100kb' })) // parse JSON bodies, reject huge ones
  app.use(cookieParser()) // read the session cookie into req.cookies
  app.use(checkOrigin) // data-changing requests must come from our frontend
  // Responses hold personal data, so the browser must not keep copies on disk.
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
  })

  app.use('/api/health', healthRouter)
  app.use('/api/auth', authRouter)

  // Everything below needs a signed-in user.
  app.use('/api/employees', requireAuth, employeesRouter)
  app.use('/api/departments', requireAuth, departmentsRouter)
  app.use('/api/activities', requireAuth, activitiesRouter)
  app.use('/api/demo', requireAuth, demoRouter)

  app.use('/api', notFound)
  app.use(errorHandler)
  return app
}
