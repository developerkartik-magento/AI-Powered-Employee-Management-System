// POST /api/demo/reset: put the sample employees, departments and activity back.
// This erases the directory for everyone, so it is refused in production.
import { Router } from 'express'
import { config } from '../config/env.js'
import { changeData } from '../lib/changeData.js'
import { HttpError } from '../lib/httpError.js'
import { seedDirectory, wipeDirectory } from '../services/demoData.js'

export const demoRouter = Router()

demoRouter.post('/reset', async (req, res) => {
  if (config.isProduction) throw new HttpError(403, 'Resetting demo data is turned off on this server.')
  await changeData(
    async (tx) => {
      await wipeDirectory(tx)
      await seedDirectory(tx)
    },
    { timeout: 20_000 },
  )
  res.status(204).end()
})
