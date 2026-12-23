// All configuration comes from environment variables (server/.env in development).
// Nothing secret is hard-coded here.
const isProduction = process.env.NODE_ENV === 'production'

export const config = {
  port: Number(process.env.PORT) || 4000,
  // In development only this computer can reach the API, not others on the same Wi-Fi.
  // In production: every network interface, unless HOST says otherwise.
  host: process.env.HOST || (isProduction ? undefined : '127.0.0.1'),
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  isProduction,
}
