import { prisma } from './prisma.js'

let queue = Promise.resolve()

/**
 * Run a data change in one transaction: everything in `work(tx)` is saved, or
 * nothing is.
 *
 * SQLite allows one writer at a time, and two transactions that both read and
 * then write can block each other until they time out. So changes wait their
 * turn here, and each takes the write lock before reading (the UPDATE below
 * matches no rows). That also means the checks in `work` always see the latest
 * data. On PostgreSQL with several servers, use a Serializable transaction instead.
 */
export function changeData(work, options) {
  const run = () =>
    prisma.$transaction(async (tx) => {
      await tx.$executeRaw`UPDATE "Department" SET "code" = "code" WHERE 1 = 0`
      return work(tx)
    }, options)
  const result = queue.then(run)
  queue = result.catch(() => {}) // a failed change must not stop the next one
  return result
}
