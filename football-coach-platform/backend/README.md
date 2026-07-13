# PitchSide API

The backend for PitchSide: real accounts (email + password), coach profiles, sessions, and
messaging — all stored in Postgres so it works across devices and browsers.

**Stack:** Express 5 + TypeScript + Drizzle ORM + PostgreSQL + bcrypt + JWT. Pure JavaScript/TypeScript
throughout — no native binaries or code-generation step required (this was a deliberate choice
over Prisma, which needs to download a platform-specific engine binary that some restricted
networks can't reach).

This has been tested end-to-end against a real local Postgres instance: signup, login, wrong-password
rejection, coach profile creation with career history, posting/filtering/deleting sessions,
starting conversations, exchanging messages, and the role-based permission checks (only a
session's owning coach can delete it, only coach accounts can post sessions, etc).

## Local setup

You'll need Node 20+ and a Postgres database (local, or a free one from
[Railway](https://railway.app) or [Supabase](https://supabase.com) — doesn't matter which for
local dev, just grab the connection string).

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
- `DATABASE_URL` — your Postgres connection string
- `JWT_SECRET` — any long random string (the `.env.example` comment has a one-liner to generate one)
- `CORS_ORIGIN` — `http://localhost:5173` for local frontend dev

Then create the tables and start the server:

```bash
npm run db:migrate
npm run dev
```

The API is now running at `http://localhost:4000`. Check it with:

```bash
curl http://localhost:4000/health
```

## Pointing the frontend at it

In `frontend/.env` (copy from `frontend/.env.example`):
```
VITE_API_URL=http://localhost:4000
```

## API overview

All authenticated routes expect `Authorization: Bearer <token>`, where the token comes from
signup/login.

| Route | Auth | Description |
|---|---|---|
| `POST /api/auth/signup` | — | `{firstName, lastName, email, password, role}` → `{user, token}` |
| `POST /api/auth/login` | — | `{email, password}` → `{user, token}` |
| `GET /api/auth/me` | ✓ | Current user, for restoring a session on page load |
| `GET /api/coaches` | — | List/filter coaches (`?location=&position=&attribute=`) |
| `GET /api/coaches/:id` | — | Full coach profile incl. career history |
| `GET /api/coaches/me` | ✓ coach | The logged-in coach's own profile, or `null` |
| `POST /api/coaches` | ✓ coach | Create or update your own profile |
| `GET /api/sessions` | — | List/filter sessions |
| `GET /api/sessions/coach/:coachId` | — | Sessions posted by one coach |
| `POST /api/sessions` | ✓ coach | Post a new session (location comes from your profile) |
| `DELETE /api/sessions/:id` | ✓ coach, owner only | Remove a session |
| `GET /api/conversations` | ✓ | Your conversations (either side), with messages |
| `POST /api/conversations` | ✓ | Start or fetch a thread with a coach (+ optional session) |
| `POST /api/conversations/:id/messages` | ✓, participant only | Send a message |

## Deploying (Railway)

Railway is the path of least resistance since it hosts both the Postgres database and the Node
server in one project.

1. Push this repo to GitHub if you haven't already (see the root `README.md`).
2. On [railway.app](https://railway.app), **New Project → Deploy from GitHub repo**, pick this repo.
3. When it asks for a root directory / build path, point it at `backend`.
4. **Add a service → Database → PostgreSQL.** Railway will inject a `DATABASE_URL` variable
   automatically — you don't need to copy it by hand.
5. On the backend service, set environment variables: `JWT_SECRET` (long random string),
   `CORS_ORIGIN` (your deployed frontend's URL, e.g. `https://saveerraniga.github.io`), and
   `NODE_ENV=production`.
6. Set the **Start Command** to `npm run build && npm run db:migrate && npm run start` so the
   database schema is created automatically on first deploy.
7. Once it's live, Railway gives you a URL like `https://your-service.up.railway.app` — that's
   your `VITE_API_URL` for the frontend.

Render works almost identically: a Web Service for `backend` (build command
`npm install && npm run build`, start command `npm run db:migrate && npm run start`) plus a
Render PostgreSQL instance, with the same environment variables.

## Database schema changes

If you change `src/db/schema.ts` later, generate and apply a migration:

```bash
npm run db:generate   # writes a new SQL file into drizzle/
npm run db:migrate    # applies any unapplied migrations
```

`npm run db:studio` opens a browser UI for poking at the data directly, which is handy while
developing.
