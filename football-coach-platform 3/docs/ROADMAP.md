# Roadmap: what's next

## Phase 2 — Real backend ✅ Done

Built in `backend/`: Express 5 + TypeScript + Drizzle ORM + PostgreSQL, JWT auth with bcrypt
password hashing. See [`backend/README.md`](../backend/README.md) for the API reference and
deployment steps. Tested end-to-end (signup, login, profile creation with career history,
posting/filtering/deleting sessions, starting conversations, exchanging messages, and the
role-based permission checks) against a real Postgres instance.

Still open from the original plan:

**Photo uploads:** coach photos are still a "paste a URL" field. Swapping this for real uploads
(S3, Cloudflare R2, or Supabase Storage) is a self-contained addition — a new `POST
/api/coaches/photo` endpoint that accepts a file, uploads it, and returns a URL to save into the
existing `photoUrl` field. No schema change needed.

**Real-time chat:** messages currently require a refresh (or re-navigating) to see new ones —
there's no push update. Fine for now; Socket.IO or a managed service (Pusher, Ably, Supabase
Realtime) would add live updates without much extra code when it's worth the complexity.

**Password reset / email verification:** there's no "forgot password" flow or email
verification yet — anyone can sign up with any email address without proving they own it. Worth
adding before this handles anything sensitive; a hosted option (Clerk, Supabase Auth, Auth0)
handles this for you if you'd rather not build it, or a simple email-based reset token is
straightforward to add to the existing JWT setup.

## Phase 3 — Mobile app

Two realistic paths, in order of effort:

1. **Capacitor** (fastest) — wraps the existing React web app in a native shell with access to
   native APIs (camera, push notifications) when needed. Minimal code changes; same React
   components ship on iOS/Android and web from one codebase. Good first step if you want an app
   store presence without a rewrite.

2. **React Native** (more native feel, more work) — a genuine native UI, sharing `src/types/`
   and the backend API as-is, but requiring new screens built with React Native's components
   instead of HTML/Tailwind. Worth it once you know the product and want a truly native feel
   (gestures, native navigation, offline support).

Given you're starting from a React + TypeScript web app with a working REST API behind it,
Capacitor is the lower-risk way to get into app stores quickly; React Native is the better
long-term investment if mobile becomes the primary way people use PitchSide. Either way, the
backend doesn't change — it's already a plain REST API that any client can call.

## Suggested order of operations from here

1. Deploy the backend (Railway/Render) and point the deployed frontend at it.
2. Get real coaches/players using it, gather feedback.
3. Add password reset + email verification before wider public use.
4. Add real photo uploads.
5. Capacitor-wrap for a fast app store presence.
6. Revisit React Native only if mobile usage/growth justifies the rebuild.
