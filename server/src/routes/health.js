// GET /api/health: is the API up, and can it reach the database?
// Used by you (or a hosting platform) to check the server is healthy.
import { Router } from 'express'
import { config } from '../config/env.js'
import { prisma } from '../lib/prisma.js'

export const healthRouter = Router()

healthRouter.get('/', async (req, res) => {
  try {
    const [employees, departments, users] = await Promise.all([
      prisma.employee.count(),
      prisma.department.count(),
      prisma.user.count(),
    ])
    res.json({
      status: 'ok',
      database: 'connected',
      // Anyone can call this route, so record counts are for development only.
      ...(!config.isProduction && { counts: { employees, departments, users } }),
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Health check: database unreachable', error)
    res.status(503).json({ status: 'error', database: 'unreachable', timestamp: new Date().toISOString() })
  }
})
