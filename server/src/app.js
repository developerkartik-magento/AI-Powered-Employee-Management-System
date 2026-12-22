// Builds the Express app (kept separate from index.js so tests can import it
// without opening a port).
import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { config } from './config/env.js'
import { checkOrigin } from './middleware/checkOrigin.js'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import { authRouter } from './routes/auth.js'
import { healthRouter } from './routes/health.js'

export function createApp() {
  const app = express()

  app.disable('x-powered-by')
  app.use(helmet()) // sensible security headers
  app.use(cors({ origin: config.clientOrigin, credentials: true })) // only our frontend may call the API
  app.use(express.json({ limit: '100kb' })) // parse JSON bodies, reject huge ones
  app.use(cookieParser()) // read the session cookie into req.cookies
  app.use(checkOrigin) // data-changing requests must come from our frontend

  app.use('/api/health', healthRouter)
  app.use('/api/auth', authRouter)
  // Next phases: app.use('/api/employees', ...), app.use('/api/departments', ...), ...

  app.use('/api', notFound)
  app.use(errorHandler)
  return app
}
