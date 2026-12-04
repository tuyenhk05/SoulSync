---
name: writing-plans
description: Break approved SoulSync features into small, verifiable engineering tasks aligned with the 5-week Zero-Cost MVP roadmap. Adapted from obra/superpowers.
---

# Writing Plans Skill (SoulSync)

Use this skill after requirements are clear and before modifying multiple files.

## Plan Template
For each feature or sprint task:
1. **Scope & Affected Workspaces**: List exact files under `packages/shared`, `database/migrations`, `apps/api`, and `apps/web`.
2. **Data & Contract Changes**:
   - SQL migrations (`001_...`, `002_...`) and indexes
   - Shared TypeScript types / Socket events in `@soulsync/shared`
3. **Step-by-Step Tasks** (each completable & testable independently):
   - Task 1: Shared types & pure helpers + unit tests
   - Task 2: Backend service/controller/gateway + unit tests
   - Task 3: Frontend mobile-first PWA UI + a11y checks
4. **Verification Commands**:
   - `pnpm typecheck`
   - `pnpm test`
   - `pnpm build`
5. **Rollback / Risk Notes**: Document cold-start, quota, or migration rollback steps.
