# PeopleHub

Employee management system for HR teams. React + Vite + Tailwind CSS frontend
with a Node.js API (Express + Prisma) in `server/`.

HR accounts, employees, departments and activity history are stored in the API's
database. Everyone who signs in sees and edits the same company directory.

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
  registration to 10 accounts per hour. Changing a password allows 10 failed
  attempts per 15 minutes per user.
- In development the API accepts connections only from this computer. To test
  from another device, set `HOST=0.0.0.0` in `server/.env`.
- Requests that change data are accepted only from the frontend's address
  (`CLIENT_ORIGIN` in `server/.env`), together with SameSite cookies.
- Validation rules are shared: the server imports `src/lib/authValidation.js`.

**Data endpoints** (all need a signed-in user):

| Endpoint                          | What it does                                                    |
| --------------------------------- | --------------------------------------------------------------- |
| `/api/employees`                  | `GET` all, `POST` to add                                        |
| `/api/employees/:id`              | `GET`, `PUT` (full profile), `DELETE`                           |
| `POST /api/employees/bulk-update` | `{ ids, department }` or `{ ids, status }`                      |
| `/api/departments`                | `GET` all, `POST` to add                                        |
| `/api/departments/:code`          | `GET`, `PUT`, `DELETE` (refused while it still has employees)   |
| `GET /api/activities`             | The 1,000 newest history entries                                |
| `POST /api/demo/reset`            | Restore the demo data for everyone (off when `NODE_ENV=production`) |

- Each change and its history entry are saved together, or not at all.
- The forms and the API share their rules (`src/lib/employeeValidation.js`,
  `src/lib/departmentValidation.js`); the API also checks types, lengths and links.
- Responses are sent with `Cache-Control: no-store`, so browsers don't keep
  employee data on disk.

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
- Pages load the latest data when you open the app, after each change, and when
  you return to the browser tab.
- AI Assistant conversations and the theme stay in this browser. Each account sees
  only its own conversations.
- The AI Assistant runs in demo mode (no AI service) on data from the API. See `src/ai/` and `.env.example` for
  how a Claude-backed provider plugs in later.

## Before putting this online

The app is set up for local use. For a real deployment:

- [ ] **Limit who can register.** Anyone who registers can see and edit all
      employees. Add invite-only registration or separate data per organization.
- [ ] Turn off the demo account (see above) and change or delete it if it exists.
- [ ] Set `NODE_ENV=production` for the API. This makes the session cookie
      HTTPS-only, turns off the demo data reset and hides error details.
- [ ] Serve the app and `/api` from one HTTPS address, and set `CLIENT_ORIGIN` to it.
- [ ] Behind a reverse proxy, configure Express's `trust proxy`. Otherwise all
      visitors share one address, and one shared sign-in limit.
- [ ] Use a database with backups (PostgreSQL instead of the SQLite file).
- [ ] Run `npm audit` here and in `server/`. Prisma 6's command-line tool currently
      reports issues in `effect` and `deepmerge-ts`; the running API doesn't use them.
      The fix is Prisma 7, which needs configuration changes.
