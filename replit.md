# SILVRheart

AI-powered social + dating platform for African youth — connecting people through matching, chat, a social feed, and community discovery.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/silvrheart run dev` — run the frontend (port 25221)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Tailwind CSS, Framer Motion, wouter
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/db/src/schema/` — Drizzle schema (profiles, likes, matches, messages, posts)
- `artifacts/api-server/src/routes/` — Express route handlers (profiles, matching, messages, feed)
- `artifacts/silvrheart/src/` — React frontend (pages: Home, Discover, Matches, Chat, Feed, Profile, Trending)
- `lib/api-client-react/src/generated/` — Generated React Query hooks
- `lib/api-zod/src/generated/` — Generated Zod validation schemas

## Architecture decisions

- Contract-first OpenAPI design: spec gates codegen which gates both frontend hooks and backend Zod validators
- Profile id=1 (Amara) acts as the "current user" for swipes, likes, and chat send actions
- Chemistry score is computed at match creation from shared hobbies + a random factor (0–100)
- AI reply suggestions are curated lists served by the backend (no external LLM required for MVP)
- All routes live under `/api` prefix, frontend served at `/`

## Product (MVP — Phase 1)

- **Discover**: Swipe-style profile browsing with mood/city filters and like/pass actions
- **Matching**: Mutual like detection creates a match with a computed chemistry score
- **Chat**: Conversation view per match with AI-generated reply suggestions
- **Feed**: Social post feed with like interactions
- **Trending**: Top posts and top profiles at a glance
- **Profile**: View and edit your own profile

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run codegen after changing `lib/api-spec/openapi.yaml` before touching route handlers
- `pnpm --filter @workspace/db run push` must be run after schema changes before starting the API server
- Express 5 wildcard routes require named params: `/{*splat}` not `*`
- Array columns in Drizzle use `.array()` method: `text("hobbies").array()`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
