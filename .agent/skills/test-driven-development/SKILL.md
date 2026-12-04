---
name: test-driven-development
description: Write failing unit/integration tests first (Red-Green-Refactor) for SoulSync matching algorithms, Geohash 9-cell radar, Inner Circle limits, and API services. Adapted from obra/superpowers.
---

# Test-Driven Development (TDD) Skill

Apply Red-Green-Refactor for all business logic in `packages/shared` and `apps/api`.

## Cycle
1. **RED**: Write a focused failing test describing the exact contract (e.g., "Inner Circle rejects 16th accepted friend", "Geohash 9-cell query includes adjacent boundary cell", "Vibe Radar filters candidates below 75% cosine similarity").
2. **GREEN**: Write the minimal clean implementation to make the test pass.
3. **REFACTOR**: Remove duplication, tighten TypeScript types, and verify all tests stay green.

## High-Priority Test Targets in SoulSync
- `packages/shared`: Geohash encoding + 9-cell neighbor calculation, Cosine similarity bounds `[0, 1]`.
- `apps/api`:
  - `RadarService`: 75% similarity threshold, anonymous masking before `ACCEPTED`, 15-member `INNER_CIRCLE` cap.
  - `ResonanceGateway`: mood-match broadcast & Silent Pulse authorization.
  - `AiMirrorService`: 384-dim embedding validation & graceful fallback when `GEMINI_API_KEY` is absent.
  - `ModerationService`: report creation and Admin resolution transitions.
