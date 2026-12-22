// GET /api/health: is the API up, and can it reach the database?
// Used by you (or a hosting platform) to check the server is healthy.
import { Router } from 'express'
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
      counts: { employees, departments, users },
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Health check: database unreachable', error)
    res.status(503).json({ status: 'error', database: 'unreachable', timestamp: new Date().toISOString() })
  }
})
