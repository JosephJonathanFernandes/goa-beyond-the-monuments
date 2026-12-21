---
trigger: glob
globs: frontend/src/**/*.{ts,tsx,css}
description: Next.js 16 frontend conventions for this repository
---

# Frontend scoped rule

Single home for frontend conventions; skills (`add-or-extend-page`, `verify-full-stack`) carry procedures.

- Next.js 16.5.1 with Cache Components + partial prefetching (`frontend/next.config.ts`). Read the matching guide in `frontend/node_modules/next/dist/docs/` before using an unfamiliar API — older assumptions are unsafe. (Next also emits its own generated agent-rules block into `frontend/AGENTS.md`; keep it reconciled with this rule, don't duplicate it.)
- Concise-first: summary + primary actions first; depth on dedicated routes (e.g. `/monuments/[slug]/evidence`), disclosures, dialogs, tabs.
- Server/Client boundaries: `"use client"` only at the smallest interactive leaf; never touch `window`/storage/speech/geolocation/clipboard/service workers during SSR.
- URL state: read search params after mount; mirror shareable state via `history.replaceState`; validate slugs/enums against curated data.
- Metadata: thoughtful `title`/`description`, self-referencing canonical, visible breadcrumbs + matching `BreadcrumbList` JSON-LD on destination pages, JSON-LD only from real fields, sitemap registration.
- Overlap: account for header, dossier sticky bar (desktop-only, offset `top-[5.875rem]` — measured header height is 93px, not 72px), mobile drawer, mobile bottom nav, compare tray, palette, dialogs, shortcuts help. No horizontal overflow at any width.
- A11y/touch: landmarks, labelled controls, visible focus, keyboard paths, reduced-motion + print layers, ≥44px primary touch targets.
- Photos: only via `frontend/src/lib/photos.ts` (verified author/licence/licence URL/source URL) rendered by `CreditedPhoto` — remote Commons images use `next/image` with `unoptimized`. Unverified → labelled generative plate (`ArchivalFrame`), never a bare image.
- Local-only state (`library.ts`, `reader-prefs.ts`, progress, visited stamps/trails, transcripts): hydration-safe external stores, guarded storage, defensive migration of older shapes.
- Reuse `open-api.ts`, `dossier-export.ts`, `geo.ts`, and existing UI primitives before adding parallels. Static Open Data API lives under `frontend/src/app/api/**`; the FastAPI backend is a separate service on :8000 with its own `/api/v1`.
