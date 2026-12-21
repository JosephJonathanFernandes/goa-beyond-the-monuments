---
name: add-or-extend-page
description: Add or substantially extend a Next.js route, dossier surface, explorer, narrative page, or reusable frontend component while preserving the concise-first UX, metadata/SEO, accessibility, and overlap-safe layout. Use for new pages, major sections, routes, widgets, and client interactions.
---

# Add or extend a page

Conventions (boundaries, metadata, overlap, SSR/local-state, photos) live in `.agents/rules/frontend.md` — this skill is the procedure.

1. Read the installed Next.js 16.5.1 docs under `frontend/node_modules/next/dist/docs/` for the exact API used. Never rely on older Next.js assumptions.
2. Choose the smallest surface: concise overview by default; depth on a dedicated route (e.g. `/monuments/[slug]/evidence`), disclosure, dialog, or tab. Reuse `PageMasthead`, `Container`, `Breadcrumbs`, `EvidenceBadge`, `SectionHeader`, `CreditedPhoto`, and existing domain components before creating parallels.
3. Keep Server Components server-side; push `"use client"` to the smallest interactive leaf.
4. URL-driven state: read `window.location.search` after mount, mirror shareable state with `history.replaceState`, validate slugs/enums against curated data.
5. Persisted browser state: guard browser APIs, reuse the external-store patterns in `frontend/src/lib/library.ts` / `frontend/src/lib/reader-prefs.ts`, keep everything local-only.
6. Metadata: `title`, `description`, self-referencing `alternates.canonical` (page or `generateMetadata`); visible breadcrumbs + `BreadcrumbList` JSON-LD via `PageMasthead`/`Breadcrumbs`; JSON-LD only from real fields via `frontend/src/components/seo/JsonLd.tsx`; register the route in `frontend/src/app/sitemap.ts` and navigation/palette/offline-pack only where the model calls for it.
7. Overlap/a11y gate: verify phone + desktop widths against header, sticky bars, drawer, bottom nav, compare tray, dialogs, palette, shortcuts help; no horizontal overflow; ≥44px primary touch targets; `print:hidden` on interactive chrome.
8. Images via `frontend/src/lib/photos.ts` + `CreditedPhoto` with verified credits; otherwise labelled generative plate (`ArchivalFrame`).
9. Data exposure: prefer a route handler reusing `frontend/src/lib/open-api.ts` (preserve ETag/304 + CORS) over duplicating payload logic in components.
10. Verify with `verify-full-stack`.
