# PeopleHub

Employee management system for HR teams. React + Vite + Tailwind CSS frontend
with a Node.js API (Express + Prisma) in `server/`.

Sign-in and HR accounts run on the API. Employee, department and activity data
is still stored in the browser's localStorage while it moves to the API, one
phase at a time.

## Run it

You need **two terminals**: one for the API, one for the frontend.

**First time only:**

```bash
npm install
cd server
npm install
cp .env.example .env     # local settings; .env is git-ignored
npm run db:migrate       # creates server/prisma/dev.db and loads the demo data
cd ..
```

**Every time:**

```bash
npm run dev:api          # terminal 1: API on http://localhost:4000
npm run dev              # terminal 2: app on http://localhost:5173
```

Then open http://localhost:5173. The frontend forwards `/api` requests to the
API (see `vite.config.js`), so both share one address and the sign-in cookie
works. If the API isn't running, the login page says so.

| Command (project root) | What it does                                     |
| ---------------------- | ------------------------------------------------ |
| `npm run dev`          | Start the frontend                               |
| `npm run dev:api`      | Start the API (same as `npm start` in server/)   |
| `npm run build`        | Production build into `dist/`                    |
| `npm run lint`         | ESLint (frontend and server)                     |

## Backend API

Node.js, Express and Prisma with a SQLite database file (`server/prisma/dev.db`).
Check it works: http://localhost:4000/api/health reports the database status and
record counts.

| Command (inside `server/`) | What it does                                           |
| -------------------------- | ------------------------------------------------------ |
| `npm run dev`              | Start the API and restart on file changes              |
| `npm start`                | Start the API (no file watching)                       |
| `npm run db:migrate`       | Apply schema changes to the database                   |
| `npm run db:seed`          | Load the demo data (only if the database is empty)     |
| `npm run db:seed:reset`    | Wipe PeopleHub data and load the demo data again       |
| `npm run db:reset`         | Drop the whole database, re-create it and seed it      |
| `npm run db:studio`        | Open Prisma Studio to browse the data in a browser     |

`npm run dev:api` doesn't restart by itself: after changing server code, stop it
with Ctrl+C and start it again. `npm run dev` inside `server/` does restart by
itself, but on Windows it can also restart when a file is only read, which cuts
off requests in progress ("Can't reach the PeopleHub server").

The demo data comes from the same `src/data/` files the frontend uses. To switch
to PostgreSQL later, change `provider` in `server/prisma/schema.prisma` and
`DATABASE_URL` in `server/.env`.

**Auth endpoints** (`/api/auth`): `POST /register`, `POST /login`, `POST /logout`,
`GET /me`, `PATCH /me` (profile) and `POST /change-password`.

- Passwords are hashed with bcrypt. Sign-in uses a random session token in an
  httpOnly cookie that page JavaScript can't read. The database stores only a
  SHA-256 hash of the token.
- "Keep me signed in" lasts 7 days. Without it, the session ends when the
  browser closes, or after 24 hours at most.
- Changing your password signs out every other browser.
- Sign-in is limited to 10 failed attempts per 15 minutes per IP address, and
  registration to 10 accounts per hour.
- Requests that change data are accepted only from the frontend's address
  (`CLIENT_ORIGIN` in `server/.env`), together with SameSite cookies.
- Validation rules are shared: the server imports `src/lib/authValidation.js`.

## Demo HR account

The database seed creates a demo account, so you can sign in without registering:

| Field    | Value                  |
| -------- | ---------------------- |
| Email    | `demo.hr@peoplehub.io` |
| Password | `PeopleHub@2026`       |

The login page also has a **Use demo account** button that fills these in.
For any real deployment, turn the demo account off, since its password is public:
set `DEMO_ACCOUNT_ENABLED=false` in `server/.env` (the account isn't created) and
`VITE_ENABLE_DEMO_ACCOUNT=false` in `.env` (the button is hidden).

You can also click **Create an HR account** to register your own account.

## Notes

- **Settings** (sidebar) lets you edit your profile, change your password, pick a
  theme, reset the demo data and clear AI Assistant history.
- Accounts and sessions live on the server. Employee, department and activity
  data is still in this browser's localStorage until the next phases move it.
- The AI Assistant runs in local demo mode. See `src/ai/` and `.env.example` for
  how a Claude-backed provider plugs in later.
