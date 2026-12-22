// One shared database client for the whole server (opening a new one per
// request would exhaust connections).
import { PrismaClient } from '@prisma/client'

export const prisma = new PrismaClient()
