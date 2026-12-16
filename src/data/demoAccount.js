// Demo HR account, created automatically on first load so the app can be tried
// without registering. Credentials are also listed in README.md.
// Turn it off with VITE_ENABLE_DEMO_ACCOUNT=false (e.g. for a real deployment).
export const DEMO_ACCOUNT_ENABLED = import.meta.env.VITE_ENABLE_DEMO_ACCOUNT !== 'false'

export const DEMO_ACCOUNT = {
  name: 'Demo HR Admin',
  email: 'demo.hr@peoplehub.io',
  password: 'PeopleHub@2026',
  organization: 'PeopleHub Demo',
  role: 'HR Administrator',
}
