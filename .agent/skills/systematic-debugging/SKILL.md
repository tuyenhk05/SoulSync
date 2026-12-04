---
name: systematic-debugging
description: Root-cause debugging workflow for Next.js PWA, NestJS API, Socket.io resonance events, pgvector queries, and Free Tier deployment issues. Adapted from obra/superpowers.
---

# Systematic Debugging Skill

Never guess-fix blindly. Follow this 4-phase root-cause process:

## Phase 1: Reproduce & Isolate
- Capture exact error message, HTTP status, Socket.io event trace, or SQL query plan.
- Identify which layer failed: `packages/shared`, `apps/web`, `apps/api`, `PostgreSQL/pgvector`, `Upstash Redis`, or `Gemini API`.

## Phase 2: Form Hypotheses (SoulSync Common Pitfalls)
- **pgvector dimension mismatch**: Check `personality_vector` is `vector(384)` AND Gemini embedding uses `outputDimensionality: 384`.
- **Radar missing nearby users**: Check Geohash precision (4–5) and ensure all 9 neighbor cells are queried.
- **Socket.io disconnects**: Check Render Free Tier cold-start timeout, CORS origin config, and client reconnect backoff.
- **TypeScript monorepo imports**: Ensure `pnpm --filter @soulsync/shared build` ran before building `apps/api` or `apps/web`.

## Phase 3: Verify Fix with a Regression Test
- Add a test reproducing the exact bug before applying the minimal fix.

## Phase 4: Re-verify Full Suite
- Run `pnpm typecheck && pnpm test && pnpm build`.
