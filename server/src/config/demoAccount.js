// Demo HR account, created by the seed script so the app can be tried without
// registering. These are intentionally public demo credentials (also listed in
// README.md). Turn it off with DEMO_ACCOUNT_ENABLED=false in server/.env.
export const DEMO_ACCOUNT_ENABLED = process.env.DEMO_ACCOUNT_ENABLED !== 'false'

export const DEMO_ACCOUNT = {
  name: 'Demo HR Admin',
  email: 'demo.hr@peoplehub.io',
  password: 'PeopleHub@2026',
  organization: 'PeopleHub Demo',
  role: 'HR Administrator',
}
