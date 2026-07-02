# Week 2 Assignment, Task Manager

Backend mentoring track, Week 2. This repository bundles the two projects that together cover the
Week 2 curriculum, so everything can be reviewed from one place.

| Folder | What it is |
| --- | --- |
| [`task-manager-sst/`](./task-manager-sst) | **The "ASSIGNMENT" row:** a CRUD Task Manager API on **SST v3 + DynamoDB** (controller-service-repository, response abstraction, pagination, Swagger docs). |
| [`task-manager-fullstack/`](./task-manager-fullstack) | **The curriculum rows:** a full-stack task manager, **Express + PostgreSQL + JWT** API and a **React** frontend with login and protected routes. |

## How the Week 2 tasks map to this repo

| Week 2 task | Where | Status |
| --- | --- | --- |
| Building a Real Database API (Postgres, full CRUD) | `task-manager-fullstack/server` | ✅ Done |
| Authentication Basics (bcrypt, JWT) | `task-manager-fullstack/server` | ✅ Done |
| Environment & Config (dotenv) | `task-manager-fullstack/server` | ✅ Done |
| Async/Await & Error Handling + Swagger | both (Swagger in `task-manager-sst`) | ✅ Done |
| Final Full-Stack Project (login, protected routes, persistent data) | `task-manager-fullstack` | ✅ Done |
| ASSIGNMENT: SST Task Manager API | `task-manager-sst` | ✅ Done (bar deploy) |
| Deployment (AWS / Render) | configs in each project | ⏳ Not deployed (configs + instructions ready) |

## Verification at a glance

- **task-manager-sst:** 39 unit tests passing; all CRUD endpoints and Swagger UI exercised locally.
- **task-manager-fullstack:** 19 unit tests passing (incl. per-user isolation); full auth + CRUD flow
  verified; clean production build; `npm audit` reports 0 vulnerabilities on the server.

## Running each project

Each subfolder has its own README with full setup, test and deploy instructions:

- [task-manager-sst/README.md](./task-manager-sst/README.md), `npm install`, `npm test`, `npm run local`.
- [task-manager-fullstack/README.md](./task-manager-fullstack/README.md), needs local PostgreSQL;
  `npm install && npm run migrate && npm test` in `server/`, `npm run dev` in `client/`.

## Deployment note

Deployment was intentionally left as a local-first exercise. Both projects are deploy-ready:
`task-manager-sst` via `sst deploy` (AWS) and `task-manager-fullstack` via its `render.yaml`
blueprint (Render + Postgres). No cloud resources are provisioned and no secrets are committed
(`.env` files are git-ignored; `.env.example` templates are included).
