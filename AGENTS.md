# AGENTS.md

## Cursor Cloud specific instructions

### Product overview

**Comm** is an npm workspaces monorepo (Node ≥22): Express API (`apps/api`), Next.js web (`apps/web`), Expo mobile (`apps/mobile`), and `packages/shared-types`. See [README.md](README.md) for the full quick start.

### Services (web E2E)

| Service | Command | Port | Required? |
|---------|---------|------|-----------|
| API | `npm run dev:api` | 4000 | Yes |
| Web | `npm run dev:web` | 3000 | Yes (web flow) |
| Mobile | `npm run dev:mobile` | Expo/Metro (8081) | Only for mobile E2E |
| Postgres + Redis | `docker compose -f infra/docker-compose.yml up -d` | 5432, 6379 | **No** — API still uses an in-memory store; compose is for future persistence |

Copy `.env.example` to `.env` before first run. The API reads `API_PORT`; web uses `NEXT_PUBLIC_API_URL` (default `http://localhost:4000`).

### Lint, build, test

From repo root:

- **Lint:** `npm run lint` (TypeScript `--noEmit` per workspace)
- **Build:** `npm run build` (API emits `dist/`; web/mobile typecheck only)
- **Tests:** No automated test suite in the repo yet; verify manually via API or web UI

### Dev servers

Run API and web in separate terminals (or tmux sessions). Wait for `API running on http://localhost:4000` before using the web app.

Health check: `curl http://localhost:4000/health` → `{"status":"ok"}`.

### Gotchas

- **Docker optional:** Postgres/Redis in `infra/docker-compose.yml` are documented in README but not wired in API code yet.
- **In-memory data:** Restarting the API clears users, communities, and posts.
- **Community posting rule:** Posts require `communityId` and active membership; profile-only posts are blocked server-side.
- **No JWT yet:** Auth is signup/profile only; no tokens or session middleware.
