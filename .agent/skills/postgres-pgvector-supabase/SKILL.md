---
name: postgres-pgvector-supabase
description: Design portable PostgreSQL + pgvector schemas, HNSW cosine similarity queries, 9-cell Geohash proximity filters, and optional Supabase RLS policies without vendor lock-in. Adapted from VoltAgent/awesome-agent-skills.
---

# PostgreSQL + pgvector (+ Optional Supabase) Skill

## Core Patterns
1. **Vector Storage & Search**:
   - Column: `personality_vector vector(384)` (matches Gemini `outputDimensionality: 384`).
   - Index: `CREATE INDEX idx_users_personality_vector ON users USING hnsw (personality_vector vector_cosine_ops);`
   - Cosine similarity formula in `pgvector`: `1 - (u.personality_vector <=> $1::vector) AS similarity`.
   - Filter: `WHERE 1 - (u.personality_vector <=> $1::vector) >= 0.75`.
2. **Geohash 9-Cell Proximity Filter**:
   - Compute center geohash prefix + 8 neighbor prefixes in TypeScript (`getGeohashSearchPrefixes(geohash, radiusKm)`).
   - Query using `LEFT(u.geohash, $precision) = ANY($prefixes)` so border users are never missed.
3. **Anti-Lock-In Architecture**:
   - Core schema (`001_initial_schema.sql`) uses pure PostgreSQL + `pgvector` — runs identically on Supabase, Neon, or local Docker.
   - Optional Supabase RLS lives strictly in `002_rls_supabase_optional.sql`.
