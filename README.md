# Comm

Community-first social platform MVP (web + mobile) where users can only post inside communities they joined.

## Monorepo apps

- `apps/api`: Express TypeScript API for auth, communities, posts, media, moderation
- `apps/web`: Next.js web client
- `apps/mobile`: Expo React Native mobile client
- `packages/shared-types`: shared TypeScript domain types
- `infra/docker-compose.yml`: local Postgres + Redis

## Quick start

1. Copy `.env.example` to `.env`
2. Start infra: `docker compose -f infra/docker-compose.yml up -d`
3. Install deps: `npm install`
4. Start apps:
   - API: `npm run dev:api`
   - Web: `npm run dev:web`
   - Mobile: `npm run dev:mobile`

## Product guardrails

- Users cannot create public profile posts.
- Every post requires a valid `communityId`.
- Server enforces that author is an active community member.
- Video media above 90 seconds is rejected.

## Launch checklist (MVP)

- [ ] Add persistent database models/migrations (replace in-memory store)
- [ ] Add JWT auth and refresh token rotation
- [ ] Connect production GIF provider and signed media uploads
- [ ] Add automated content scanning and abuse heuristics
- [ ] Publish full legal pages and trust/safety operations process