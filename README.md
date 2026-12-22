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

## Backend API (in progress)

The `server/` folder holds the API: Node.js, Express and Prisma with a SQLite
database file. **The frontend doesn't use it yet**: it still reads localStorage
until the API endpoints are connected in later phases.

```bash
cd server
npm install
cp .env.example .env     # local settings; .env is git-ignored
npm run db:migrate       # creates prisma/dev.db and loads the demo data
npm run dev              # http://localhost:4000 (restarts when files change)
```

Check it works: http://localhost:4000/api/health should report 32 employees,
5 departments and 1 user.

| Command (inside `server/`) | What it does                                           |
| -------------------------- | ------------------------------------------------------ |
| `npm run dev`              | Start the API and restart on file changes              |
| `npm start`                | Start the API (no file watching)                       |
| `npm run db:migrate`       | Apply schema changes to the database                   |
| `npm run db:seed`          | Load the demo data (only if the database is empty)     |
| `npm run db:seed:reset`    | Wipe PeopleHub data and load the demo data again       |
| `npm run db:reset`         | Drop the whole database, re-create it and seed it      |
| `npm run db:studio`        | Open Prisma Studio to browse the data in a browser     |

The demo data comes from the same `src/data/` files the frontend uses. To switch
to PostgreSQL later, change `provider` in `server/prisma/schema.prisma` and
`DATABASE_URL` in `server/.env`.

## Demo HR account

A demo account is created automatically, so you can sign in without registering:

| Field    | Value                  |
| -------- | ---------------------- |
| Email    | `demo.hr@peoplehub.io` |
| Password | `PeopleHub@2026`       |

The login page also has a **Use demo account** button that fills these in.
The values live in `src/data/demoAccount.js`. Set `VITE_ENABLE_DEMO_ACCOUNT=false`
in `.env` to turn the demo account off (do this for any real deployment, since the
password is public). The backend seeds the same account; turn it off there with
`DEMO_ACCOUNT_ENABLED=false` in `server/.env`.

You can also click **Create an HR account** to register your own account.

## Notes

- **Settings** (sidebar) lets you edit your profile, change your password, pick a
  theme, reset the demo data and clear AI Assistant history.

- Accounts, sessions and app data are stored only in this browser. Passwords are
  hashed (PBKDF2 + salt), but real authentication needs a backend.
- The AI Assistant runs in local demo mode. See `src/ai/` and `.env.example` for
  how a Claude-backed provider plugs in later.
