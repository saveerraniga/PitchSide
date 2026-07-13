# PitchSide — Football Coaching Marketplace

A web platform connecting football (soccer) coaches with players and parents looking for
1-on-1 or group coaching sessions. Coaches publish a profile and post sessions; players and
parents browse, filter, and message coaches directly to arrange payment (bank transfer or cash).

This is now a **real full-stack app**: a React frontend (`frontend/`) talking to a real backend
(`backend/`) with Postgres-backed accounts, sessions, and messaging — accounts and profiles work
across devices and browsers, not just one machine's local storage. See
[`backend/README.md`](./backend/README.md) for API details and deployment, and
[`docs/ROADMAP.md`](./docs/ROADMAP.md) for what's next (native mobile app).

## Tech stack

**Frontend:** React 19 + TypeScript + Vite, React Router, Tailwind CSS, lucide-react icons.

**Backend:** Express 5 + TypeScript + Drizzle ORM + PostgreSQL, bcrypt (password hashing) + JWT
(sessions). Pure JavaScript/TypeScript with no native binaries or code-gen step.

## Getting started (local development)

You need both pieces running: the backend (with a Postgres database) and the frontend.

**1. Backend** — see [`backend/README.md`](./backend/README.md) for full detail, short version:
```bash
cd backend
npm install
cp .env.example .env   # fill in DATABASE_URL and JWT_SECRET
npm run db:migrate
npm run dev             # http://localhost:4000
```

**2. Frontend:**
```bash
cd frontend
npm install
cp .env.example .env    # VITE_API_URL=http://localhost:4000 (the default if you skip this)
npm run dev              # http://localhost:5173
```

## Trying it out

Anyone can create a real account with their own email and password. Go to **Sign in**, and if
your email isn't recognized you'll be walked into creating an account with your first name, last
name, password, and whether you're an **Athlete**, **Parent**, or **Coach**. New coach accounts
are sent straight to the profile builder, since a coach needs a profile before they show up in
search. Accounts, profiles, sessions, and messages are all stored in Postgres now, so they follow
you to any device or browser you sign in from.

## Feature overview

**Coach profiles** include: name, age, photo, bio, location (Auckland / Hamilton / Christchurch /
etc.), languages spoken, coaching licence, years playing experience, years coaching experience,
age groups coached, positions specialised in, attributes specialised in (Pace, Finishing,
Passing, Ball Control, Defending), playing career history, and coaching career history.

**Sessions** include: title, description, location, venue, type (1-on-1 or Group, with a spots
counter for groups), a typed **minimum/maximum age range**, positions, attribute focus, price
(hourly or fixed), accepted payment methods (Bank Transfer / Cash), date, time, and duration.

**Search & filtering** — both the coach directory and the session board can be filtered by
location, position, attribute, and (for sessions) session type, payment method, and max price.

**Messaging** — a dedicated inbox per account. Conversations are tied to a coach + player pair
and optionally a specific session, so context (which session, price, payment method) is always
visible in the chat header.

## Design system

The brief specifies Grey, Sky Blue, Black, and White. This is implemented as:

- **Sky blue** (`sky-500`, `#0EA0E6`) — primary actions, links, active filters
- **Near-black** (`pitch-black`, `#0B0D0F`) — header/hero surfaces, dark text
- **Slate grey scale** — body text, borders, muted UI
- **White** — page and card backgrounds

Typography: **Big Shoulders Display** (condensed, sporty) for headings, **Inter** for body copy,
**Space Mono** for prices/data. The visual signature is a subtle "pitch-lines" texture on dark
hero/header surfaces and squad-sheet-style position/attribute pill tags on coach and session
cards.

## Project structure

```
frontend/
  src/
    types/           — shared TypeScript types (mirrors the backend's DB schema)
    services/api.ts  — fetch wrapper used by both contexts below
    context/         — AuthContext (real login/signup) + AppDataContext (coaches/sessions/messages)
    components/
      ui/            — Button, Badge, TogglePill, Card
      layout/        — Navbar, Footer, Layout
      coach/         — CoachCard, CoachFilters
      session/       — SessionCard, SessionFilters
      chat/          — ConversationList, ChatWindow
    pages/           — one file per route (see src/App.tsx for the route list)

backend/
  src/
    db/schema.ts     — Drizzle table definitions (source of truth for the DB)
    routes/          — auth, coaches, sessions, conversations
    middleware/auth.ts — JWT verification
    lib/             — password hashing, JWT signing, ID generation
  drizzle/           — generated SQL migrations
```

## Deploying

**Frontend** deploys to GitHub Pages via the included `.github/workflows/deploy.yml` — push to
`main` and it builds and publishes automatically. One extra step versus before: set a repository
**variable** (not secret) named `VITE_API_URL` under Settings → Secrets and variables → Actions →
Variables, pointing at your deployed backend's URL. Without this, the deployed frontend will try
to talk to `http://localhost:4000` and fail.

**Backend** — see [`backend/README.md`](./backend/README.md) for step-by-step Railway/Render
deployment.

## Pushing to GitHub

From the **repo root** (one level above `frontend/` and `backend/`):

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <your-empty-github-repo-url>
git push -u origin main
```
