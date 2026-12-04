---
name: visual-qa-accessibility
description: Audit SoulSync web UI for WCAG 2.1 AA contrast, minimum 44x44px mobile tap targets, semantic landmarks, screen reader live regions, and reduced-motion safety. Adapted from spencerpauly/awesome-cursor-skills.
---

# Visual QA & Accessibility Audit Skill

Run this checklist after every UI change in `apps/web`:

## Checklist
1. **Color Contrast (WCAG AA)**:
   - Normal text ≥ `4.5:1`, large text & UI icons ≥ `3:1` against dark backgrounds (`#0B1020`, `#131A2E`).
   - Do not use saturated neon aura colors as raw text color on dark cards without verifying contrast; pair colored dots/glows with light neutral text (`#F8FAFC`, `#CBD5E1`).
2. **Non-Color Indicators**:
   - Every mood/aura state and Resonance status displays both a readable label and an icon/badge.
3. **Tap Targets**:
   - Every button, tab, mood chip, and Silent Pulse action is at least `44x44px` (`min-h-11 min-w-11`).
4. **Keyboard & Screen Reader Semantics**:
   - Use `<header>`, `<main>`, `<nav aria-label="...">`, logical `<h1>`–`<h3>` hierarchy, and visible `focus-visible` outlines.
   - Announce incoming Silent Pulses and Resonance matches via `aria-live="polite"`.
5. **Motion Safety**:
   - Wrap glowing/pulsing aura animations with `@media (prefers-reduced-motion: reduce)` fallbacks.
6. **Typecheck Verification**:
   - Always run `pnpm --filter @soulsync/web typecheck` after UI edits.
