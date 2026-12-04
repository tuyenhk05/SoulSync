---
name: nextjs-pwa-mobile-first
description: Build installable mobile-first Next.js App Router PWA screens for SoulSync (Soul Sanctuary, Frequency Resonance, Vibe Radar, AI Soul Mirror, Chat) with Tailwind CSS. Adapted from VoltAgent/awesome-agent-skills & sickn33/agentic-awesome-skills.
---

# Next.js PWA Mobile-First Skill (`apps/web`)

## Guidelines
1. **App Router & Bundle Discipline**:
   - Keep pages lean with Server Components where possible; isolate interactive aura orbs, audio playback, and Socket.io hooks inside small `'use client'` components.
   - Use shared types from `@soulsync/shared` to stay 100% synced with `apps/api`.
2. **PWA Readiness**:
   - Maintain valid `public/manifest.json` (name, short_name, display: `standalone`, theme_color `#0B1020`, icons).
   - Design sticky bottom navigation with safe-area padding (`pb-safe`) for iOS/Android standalone mode.
3. **Calm Sanctuary Visual System**:
   - Dark ambient palette (`#0B1020` base, `#131A2E` cards) with soft radial aura glows derived from user `aura_color`.
   - Never rely on aura color alone — always pair with Vietnamese mood label + semantic badge.
4. **Offline & Cold-Start UX**:
   - Show non-blocking status banners when `apps/api` is waking up on Render Free Tier.
   - Keep optimistic UI updates for mood selection and Silent Pulse feedback.
