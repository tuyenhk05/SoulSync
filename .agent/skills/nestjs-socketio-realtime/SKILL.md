---
name: nestjs-socketio-realtime
description: Implement NestJS modular REST endpoints, Socket.io /resonance gateway, Upstash Redis presence caching, and Gemini Flash/Embedding services within a 512MB RAM Free Tier budget.
---

# NestJS + Socket.io Realtime Skill (`apps/api`)

## Architecture Standards
1. **Module Boundaries**:
   - `AuthModule`: Supports both standalone JWT and Supabase Auth token verification (zero vendor lock-in).
   - `SanctuaryModule`: Energy map (aura color, mood, ambient sound) & micro-journal CRUD.
   - `ResonanceModule`: Socket.io `/resonance` gateway broadcasting frequency matches and Silent Pulses.
   - `RadarModule`: 9-cell Geohash + `pgvector` Cosine Similarity (> 0.75) anonymous discovery & mutual unlock + 15-member Inner Circle enforcement.
   - `AiMirrorModule`: Gemini Flash + 384-dim Embedding with cached weekly reflections.
   - `ChatModule` & `ModerationModule`: 1-1 chat persistence + Admin safety reports.
2. **Socket.io Best Practices**:
   - Authenticate socket handshake via token/userId header before joining rooms (`mood:<moodTag>`, `user:<userId>`).
   - Store online presence + aura snapshot in Redis with `EX 120` TTL; avoid writing on every minor UI change.
3. **Resilience**:
   - Always configure CORS from `WEB_ORIGIN`.
   - Expose `GET /api/health` for Render/Koyeb readiness probes.
