// All configuration comes from environment variables (server/.env in development).
// Nothing secret is hard-coded here.
export const config = {
  port: Number(process.env.PORT) || 4000,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  isProduction: process.env.NODE_ENV === 'production',
}
