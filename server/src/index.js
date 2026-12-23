// Entry point: start the HTTP server and shut it down cleanly.
import { createApp } from './app.js'
import { config } from './config/env.js'
import { prisma } from './lib/prisma.js'

const server = createApp().listen(config.port, config.host, (error) => {
  if (error) throw error // for example, the port is already in use
  console.log(`PeopleHub API listening on http://localhost:${config.port}`)
  console.log(`Health check: http://localhost:${config.port}/api/health`)
})

// Ctrl+C or a hosting platform stopping the app: finish requests, close the database.
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(async () => {
      await prisma.$disconnect()
      process.exit(0)
    })
  })
}
