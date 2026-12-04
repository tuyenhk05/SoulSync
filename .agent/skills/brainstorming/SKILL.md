---
name: brainstorming
description: Clarify product ideas, user flows, edge cases, and architectural tradeoffs before writing code for SoulSync features. Adapted from obra/superpowers workflow.
---

# Brainstorming Skill (SoulSync)

Use this skill before building any new feature or major refactor.

## Workflow
1. **Understand Intent & Persona**: Identify which actor is impacted (`User`, `AI & Matching Engine`, or `Admin`) and which SoulSync pillar applies (`Soul Sanctuary`, `Frequency Resonance`, `Inner Circle & Vibe Radar`, `AI Soul Mirror`).
2. **Check Zero-Cost Constraints**: Evaluate impact on Free Tier budgets:
   - Render/Koyeb: 512MB RAM, cold-start behavior
   - Supabase/Neon: 500MB PostgreSQL + `pgvector`
   - Upstash Redis: 10,000 requests/day
   - Gemini API: Free Tier rate limits (cache outputs when possible)
   - Cloudflare R2: 10GB storage, $0 egress
3. **Check Privacy & Safety**: Verify anonymous radar masking, location obfuscation (never leak raw geohash/GPS), and moderation/blocking paths.
4. **Explore 2–3 Approaches**: Compare simplicity, maintainability, and lock-in risk; recommend one clear option.
5. **Hand Off to `writing-plans`**: Produce a concise spec summary with acceptance criteria before coding.
