# PeopleHub

Employee management system for HR teams. React + Vite + Tailwind CSS, frontend only
(data is stored in the browser's localStorage until a backend is added).

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

Other scripts:

| Command         | What it does                                     |
| --------------- | ------------------------------------------------ |
| `npm run build` | Production build into `dist/`                    |
| `npm run lint`  | ESLint (React, hooks and accessibility rules)    |

## Demo HR account

A demo account is created automatically, so you can sign in without registering:

| Field    | Value                  |
| -------- | ---------------------- |
| Email    | `demo.hr@peoplehub.io` |
| Password | `PeopleHub@2026`       |

The login page also has a **Use demo account** button that fills these in.
The values live in `src/data/demoAccount.js`. Set `VITE_ENABLE_DEMO_ACCOUNT=false`
in `.env` to turn the demo account off (do this for any real deployment, since the
password is public).

You can also click **Create an HR account** to register your own account.

## Notes

- **Settings** (sidebar) lets you edit your profile, change your password, pick a
  theme, reset the demo data and clear AI Assistant history.

- Accounts, sessions and app data are stored only in this browser. Passwords are
  hashed (PBKDF2 + salt), but real authentication needs a backend.
- The AI Assistant runs in local demo mode. See `src/ai/` and `.env.example` for
  how a Claude-backed provider plugs in later.
