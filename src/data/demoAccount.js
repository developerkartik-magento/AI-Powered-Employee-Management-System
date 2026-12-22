// Demo HR account details, used by the login page's "Use demo account" button.
// The account itself is created by the server seed (server/src/config/demoAccount.js).
// Credentials are also listed in README.md. Hide the button with
// VITE_ENABLE_DEMO_ACCOUNT=false (e.g. for a real deployment).
export const DEMO_ACCOUNT_ENABLED = import.meta.env.VITE_ENABLE_DEMO_ACCOUNT !== 'false'

export const DEMO_ACCOUNT = {
  name: 'Demo HR Admin',
  email: 'demo.hr@peoplehub.io',
  password: 'PeopleHub@2026',
  organization: 'PeopleHub Demo',
  role: 'HR Administrator',
}
