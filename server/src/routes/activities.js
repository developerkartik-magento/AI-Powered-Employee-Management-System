// GET /api/activities → { activities }: the newest history entries, for
// notifications, the dashboard feed and employee timelines.
import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { toActivity } from '../services/directory.js'

export const activitiesRouter = Router()

const MAX_ACTIVITIES = 1000

activitiesRouter.get('/', async (req, res) => {
  const rows = await prisma.activity.findMany({ orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: MAX_ACTIVITIES })
  res.json({ activities: rows.map(toActivity) })
})
