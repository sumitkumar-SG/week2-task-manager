# Task Manager (Full-Stack)

A full-stack task manager: **Express + PostgreSQL + JWT** API and a **React (Vite)** frontend
with login, protected routes and per-user persistent data. Built to cover the remaining Week 2
curriculum tasks in one coherent app.

This is the conventional (non-serverless) counterpart to `task-manager-sst`; it reuses the same
layered architecture and `{ data }` / `{ error }` response contract.

## Week 2 tasks covered

| Task | How |
| --- | --- |
| Building a Real Database API | Express + PostgreSQL (`pg`), parameterised SQL, full CRUD |
| Authentication Basics | bcrypt password hashing + JWT login/auth, protected routes |
| Environment & Config | `dotenv` + a validated `config/env.js`, `.env.example` |
| Async/Await & Error Handling | async-handler wrapper + global error middleware |
| Final Full-Stack Project | React login/register, protected routes, Postgres-backed data |
| Deployment | `render.yaml` blueprint + instructions (you run the deploy) |

## Architecture

```
client (React + Vite)                     server (Express)
  pages: Login / Register / Tasks           routes -> controllers -> services -> repositories
  AuthContext (JWT in localStorage)         middleware: authenticate (JWT), global error handler
  api/client.js (fetch + Bearer)            db: pg Pool + idempotent migrations
        │  /api (proxied in dev)                    │
        └───────────────► Express API ─────────────┴──► PostgreSQL
```

- **Controller → service → repository** layering; the service holds validation/business rules and
  throws typed `HttpError`s; the global handler maps them to the response envelope.
- **Per-user data:** every task query is scoped to `req.user.id`, so users only ever see their own
  tasks (another user's task reads as `404`).

## API

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | – | Create account, returns `{ token, user }` |
| POST | `/api/auth/login` | – | Log in, returns `{ token, user }` |
| GET | `/api/auth/me` | ✔ | Current user |
| GET | `/api/tasks` | ✔ | List own tasks, paginated (`?limit=&offset=`) |
| POST | `/api/tasks` | ✔ | Create a task |
| GET/PUT/DELETE | `/api/tasks/:id` | ✔ | Read / replace / delete own task |

Pagination returns `{ items, pagination: { limit, offset, total, hasMore } }` (Postgres-native
`LIMIT`/`OFFSET`, complementing the cursor style used in `task-manager-sst`).

## Security notes

Auth is security-sensitive, so this is deliberate, not incidental:

- Passwords hashed with **bcrypt** (cost 12); the hash is never returned.
- **JWT** signed with `JWT_SECRET` from the environment (never committed), short expiry (`1h`),
  verified on every protected route.
- Login returns a **generic** "Invalid email or password" to avoid user enumeration.
- **All SQL is parameterised** (`$1, $2 ...`) to prevent SQL injection.
- **CORS** restricted to `CLIENT_ORIGIN`.
- Known non-goals (would add for real production): refresh tokens, rate limiting, email
  verification, password-reset.

## Run locally

Prerequisites: Node 20+, and a local PostgreSQL running on `:5432`.

```bash
# 1. Databases
createdb taskmanager
createdb taskmanager_test

# 2. Backend
cd server
cp .env.example .env         # adjust DATABASE_URL / JWT_SECRET if needed
npm install
npm run migrate              # create tables
npm test                     # 19 tests: auth, CRUD, per-user isolation, validation
npm start                    # API on http://localhost:3001

# 3. Frontend (separate terminal)
cd client
npm install
npm run dev                  # app on http://localhost:5173 (proxies /api -> :3001)
```

Open http://localhost:5173, register an account, then add / update / delete tasks. Logging out
and revisiting a protected page redirects you to the login screen.

## Deploy

`render.yaml` is a Render Blueprint defining the database, API and static site. You run the deploy
(it needs your own account; no secrets are committed).

1. Push this project to a Git repo.
2. Render Dashboard → **New → Blueprint** → select the repo. It creates the Postgres DB, the API,
   and the static site.
3. After the first deploy, set the two cross-referencing values and redeploy:
   - API service → `CLIENT_ORIGIN` = the static site URL.
   - Static site → `VITE_API_URL` = the API URL.
4. `JWT_SECRET` is generated automatically; `DATABASE_URL` is wired from the managed database with
   `DATABASE_SSL=true`. Migrations run on boot.

Railway/Fly/Neon work too: provide the same env vars (`DATABASE_URL`, `DATABASE_SSL`, `JWT_SECRET`,
`CLIENT_ORIGIN` for the API; `VITE_API_URL` for the built frontend).

## Project layout

```
task-manager-fullstack/
├── render.yaml                 # deploy blueprint
├── server/                     # Express + Postgres + JWT
│   ├── src/{config,db,lib,middleware,repositories,services,controllers,routes,app.js,index.js}
│   └── test/                   # node:test (auth, tasks, per-user isolation)
└── client/                     # React + Vite
    └── src/{api,auth,pages,components,App.jsx,main.jsx}
```
