# GOA: BEYOND THE MONUMENTS — Frontend

The Next.js frontend for an evidence-based digital heritage atlas of Goa. The
interface is built as a museum-editorial reading room: deep forest and laterite
tones, brass accents, rice-paper grain, oversized serif display type, and mono
micro-labels.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm run start   # serve the production build
npm run lint    # eslint
npx tsc --noEmit  # typecheck
```

The optional FastAPI backend (citation-grounded RAG) runs on port `8000`. When it
is unavailable the assistant falls back to the bundled offline curated index.

Set a canonical origin for production metadata, sitemap, and share cards:

```bash
NEXT_PUBLIC_SITE_URL="https://your-domain.example" npm run build
```

It defaults to `https://goabeyondthemonuments.org` in `src/lib/site.ts`.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Frontispiece: generative hero atlas, cabinet of plates, era time-lens |
| `/monuments` | Monument dossier index |
| `/monuments/[slug]` | Full evidence dossier for a single monument |
| `/liberation` | Goa liberation & struggle history (1946–1987) with labelled claims |
| `/explore` | Interactive MapLibre GL heritage map with facet filters |
| `/timelines` | Chronological explorer |
| `/architecture` | Materials, craft, and structural hotspots |
| `/stories` | Narrative comparisons and transformations |
| `/perspectives` | Competing historical interpretations |
| `/sources` | Claim provenance, sources, and knowledge gaps |
| `/assistant` | Citation-bound RAG research assistant |
| `/trails` | Atlas-derived field routes by taluka, category, and era |
| `/library` | Your saved dossiers, recently viewed, and private notes (this device) |
| `/api` | Open Data API documentation (JSON/CSV endpoints, no key required) |
| `/offline` | Offline fallback shown when the network is unavailable |
| `/about` | Editorial methodology and evidence standards |
| `/admin` | Human-in-the-loop editorial verification |

## Key frontend patterns

- **Generative visuals, not stock photography.** `ArchivalFrame` renders measured
  architectural plates as inline SVG; `HeroAtlas` draws the Mandovi landscape.
- **Evidence-aware UI.** Every claim is tagged as verified baseline, scholarly
  interpretation, oral tradition, or a documented evidence gap.
- **Global command search.** `AtlasIndex` opens with `⌘K` / `Ctrl+K` or `/`, and
  searches pages, monuments, eras, and sources. It can also be opened
  programmatically via `window.dispatchEvent(new Event("atlas:open"))`.
- **Deep links.** `/assistant?q=...&monument=...` pre-asks a grounded question;
  `/explore?site=...` focuses a site on the map and in the dossier panel. These
  are read after mount so the pages stay static and fully server-rendered.
- **Shareable directory state.** Directory filters, sorting, search text, and the
  comparison selection are mirrored into the URL (`/monuments?q=…&category=…&taluka=…&sort=…&compare=…`),
  so any narrowed view can be bookmarked or sent. This also backs the
  `SearchAction` promise in the site's JSON-LD.
- **Comparison workspace.** Select up to three dossiers to open a side-by-side
  field table in a native `<dialog>` (keyboard- and backdrop-dismissible). A deep
  link such as `/monuments?compare=fort-aguada,reis-magos-fort` restores the
  selection and reopens the table.
- **Citation export.** `/sources` can export the whole bibliography as BibTeX or
  RIS (copy or download), and every source card has a one-click "Cite source"
  action. Text is taken verbatim from the curated records.
- **Dossier export.** Every dossier offers a Markdown document and a structured
  JSON record built from the curated fields, claims, timeline, and resolved
  sources. The comparison workspace can copy its table as Markdown or download
  it as CSV.
- **Orientation.** Dossier pages carry a visible breadcrumb trail plus
  `BreadcrumbList` JSON-LD, and previous/next plate links so the collection can
  be read in order.
- **Dossier reader.** Long dossiers get a sticky contents rail with scroll-spy
  highlighting (a horizontal jump bar on small screens), a facts card, anchor
  sections (`#evidence`, `#timeline`, …), and a "Directions" link to the site's
  coordinates.
- **Claim provenance, joined.** Each dossier claim is joined to the claims
  registry by identifier to show its last-reviewed date and, per linked source,
  the recorded relation (*supports* / *conflicts* / *contextualizes*, with page
  reference when present). Source cards link back from `/sources#src-<code>`.
- **Personal library.** Bookmark dossiers, track recently viewed plates, and
  keep private per-dossier research notes — all in `localStorage` via
  `src/lib/library.ts` (`useSyncExternalStore`, SSR-safe). `/library` collects
  them; the directory has a "Saved only" filter (`?saved=1`), and the home page
  shows a "Continue reading" strip when history exists.
- **Dataset export.** `/sources` can download the entire curated dataset as
  JSON (monuments, claims registry, sources, eras) or a one-row-per-monument
  CSV for research tools.
- **Installable & offline.** PNG app icons (192/512 + Apple touch), and a
  production-only service worker (`public/sw.js`) that caches visited pages
  and static assets, falling back to `/offline` when unreachable.
- **Keyboard & accessibility.** Visible `:focus-visible` rings, reduced-motion
  and print layers, and `⌘K` / `/` search throughout.
- **Open Data API.** `/api/monuments` (filterable by `q`, `category`,
  `taluka`, `era`), `/api/monuments/{slug}`, `/api/dataset` (including a
  `liberation` section), `/api/monuments.csv`, `/api/claims` (filterable,
  with dossier permalinks), `/api/sources`, `/api/materials`, and
  `/api/graph?layer=` serve the same curated records as JSON/CSV with CORS,
  cache headers, strong ETags (`304` on `If-None-Match`), and dataset-version
  headers — documented at `/api` with `DataCatalog` JSON-LD.
- **Liberation & struggle history.** `/liberation` presents the 1946–1987
  freedom movement — organized resistance, the 15 August 1955 border
  crossings (casualty totals explicitly left source-dependent), Operation
  Vijay, treaty recognition, the Opinion Poll, and statehood — as labelled,
  source-linked claims integrated with the registry, perspectives, timelines,
  RSS feed, and related fort/church dossiers.
- **Evidence network.** On `/sources`, monuments are plotted by their real
  coordinates (sized by claims recorded) with toggleable layers for recorded
  relationships, shared sources, and shared eras — plus an equivalent list
  for screen-reader and keyboard users.
- **Field mode.** `/explore` can sort sites by straight-line distance and
  cardinal direction from the visitor (on-device geolocation only), and the
  Library's itinerary builder orders saved dossiers into a nearest-neighbour
  (or plate-order) field route with per-leg distances, a full route link,
  and Markdown/CSV/print export. All distances are labelled straight-line.
- **Listen mode.** Dossiers can be read aloud via the device's speech
  synthesis (`ListenDossier`) — generated locally, never uploaded.
- **Dossier timeline stepper.** Events are scrubbed/stepped through
  interactively (slider, prev/next, full index list), each linking to its era
  anchor on `/timelines`; print still carries the complete timeline.
- **Claim-level citation.** Every claim card has a "Cite claim" copy action
  and a claim-status distribution bar (counts only — never a reliability score).
  Related-site cards name the sources the two dossiers share.
- **Field trails.** `/trails` derives honest groupings (same taluka /
  category / era, de-duplicated), ordered nearest-first with straight-line
  legs, and hands any trail to the itinerary builder via
  `/library?itinerary=<slugs>`.
- **Shareable map views.** `/explore` mirrors search, filters, and the
  selected site into the URL (`?category=Fort&site=fort-aguada`).
- **Palette depth.** `⌘K` search now covers claims and events in addition to
  pages, monuments, eras, and sources; the empty state leads with recently
  viewed dossiers. Press `?` anywhere for the shortcuts panel.
- **Assistant continuity.** Citations in answers link to the exact claim and
  source anchor; conversations persist on-device and export as a cited
  Markdown transcript.
- **Story & interpretation depth.** Living-heritage theme cards are
  listenable and anchor-linked (`/stories#vernacular-houses`); perspective
  dossiers can be listened to and every claim links out to the evidence
  registry and its dossier evidence section.
- **Architecture cross-links.** Typology studies deep-link via
  `/architecture?study=…` and chip-link to the measured example dossiers
  (or the vernacular-houses story for domestic typologies).
- **Compare from a dossier.** Connected-site cards link straight into the
  side-by-side comparison (`/monuments?compare=a,b`, dialog auto-opens).
- **Breadcrumbs everywhere.** All masthead pages render a visible trail plus
  matching `BreadcrumbList` JSON-LD via the shared `PageMasthead`.
- **Mobile-first navigation.** Phones get a thumb-reach bottom bar (Home /
  Map / Dossiers / Library with saved count / Search) with safe-area padding;
  the shortcuts button and comparison tray lift clear of it, and page content
  reserves space so the footer is never obscured.
- **Sticky dossier bar.** After scrolling past the hero, a compact bar slides
  in under the header with plate, title, Save, Listen, Ask, and Map — the
  dossier's key actions without scrolling back up.
- **Touch & motion comfort.** Dossier actions meet 44px touch targets, and
  the reader preferences add a manual Reduced-motion option alongside text
  size and typeface.
- **Keyboard dossier travel.** `Alt+←/→` moves between neighbouring dossiers
  (documented in the `?` shortcuts panel).
- **Map geolocation.** The explorer map carries a native locate control
  alongside Field Mode's distance ranking.
- **Reading progress.** Dossiers record how far you've read and the section
  you're in (on-device only, forward-only); the Library's "Continue reading"
  list resumes each dossier at the exact section anchor.
- **Field checklist.** Mark dossiers as visited ("I've stood here") from the
  dossier header or the Library checklist — personal bookkeeping with a
  progress bar, included in the library export. Never a review or rating.
- **Materials index.** `/materials` groups every recorded primary material
  with the dossiers using it; dossier material chips link into it.
- **Claim permalinks.** Every claim card carries a stable `#CLM-…` anchor and
  a `#` permalink (e.g. `/monuments/fort-aguada#CLM-FA-001`).
- **Expanded Open Data API.** `/api/claims` (filterable, with dossier
  permalinks), `/api/sources` (with citing claims/monuments),
  `/api/materials`, and `/api/graph?layer=related|sources|era` — all with
  ETag/304 support like the existing endpoints.
- **Deep registry links.** Dossier claim IDs open the sources registry with
  that claim inspected (`/sources?claim=CLM-…`); the registry also filters by
  monument and source relation, and mirrors its state into the URL.
- **Dossier mini-map.** Each dossier plots itself among its recorded
  neighbours (clickable markers, fit-to-bounds), with a plain-link fallback.
- **Explore handoffs.** The map inspector saves sites, starts itineraries
  from the active or filtered set, and lists straight-line distances from the
  active monument.
- **Offline field pack.** From the Library, one action caches every core
  page through the service worker (`Accept: text/html` fetches), and the
  whole personal library (saved, recent, notes) exports as Markdown.
- **Reader preferences.** Text size (A/A+/A++) and serif/sans typeface,
  persisted on-device and applied atlas-wide from the dossier rail.
- **Element search.** The `⌘K` palette also indexes architectural elements
  across dossiers, landing on the annotator section.
- **RSS feed.** `/feed.xml` publishes dossier records dated by their claims'
  last-reviewed dates (never the build time), discoverable via the site-wide
  `alternate` link type.
- **Discoverability.** `robots.ts`, `sitemap.ts` (all static routes plus every
  monument slug), `manifest.ts`, an SVG app icon, and `next/og` social cards —
  a site-wide card at `/opengraph-image` and a per-dossier card at
  `/monuments/[slug]/opengraph-image`.
- **Structured data.** JSON-LD `WebSite` + `Organization` site-wide, and a
  `TouristAttraction` with `GeoCoordinates` and `PostalAddress` on each dossier.
- **Dossier actions.** Every monument page can copy a formatted citation, copy
  its link, use the native share sheet when available, or print a clean document.
- **Print styles.** `globals.css` includes an `@media print` layer that removes
  navigation and ink-heavy dark surfaces and annotates link destinations.
- **Resilience.** `loading.tsx` skeletons, `error.tsx`, `global-error.tsx`, and a
  branded `not-found.tsx` all speak the archive's visual language.
- **Design tokens** live in `src/app/globals.css` (palette, grain, serif/mono
  scales, plate frames, buttons, motion, and print rules).

## Project structure

```
src/
  app/                 Route segments, metadata routes, global styles
  components/
    layout/            Header, footer, skip link
    home/              HeroAtlas, CabinetShowcase, TimeLens
    atlas/             Global command palette
    explore/           MapLibre explorer
    assistant/         RAG console
    monuments/         Directory filters + dossier share/cite/print actions
    seo/               JSON-LD renderer
    ui/                ArchivalFrame, PageMasthead, EvidenceBadge, Breadcrumbs, Container
  lib/
    heritage-data.ts   Curated monuments, sources, claims, perspectives
    site.ts            Canonical origin, name, description, URL helpers
    clipboard.ts       Clipboard copy + text-file download helpers
    library.ts         Personal library store (bookmarks, recents, notes)
    geo.ts             Haversine distance, bearings, route ordering
    open-api.ts        Open Data API payload builders and filters
    dossier-export.ts  Markdown/JSON dossier + Markdown/CSV comparison builders
    og-image.tsx       Shared next/og social-card renderer
    api.ts             Backend client with graceful fallbacks
    local-rag.ts       Offline grounded retrieval used when the API is down
```

## Notes

This project uses the Next.js App Router with Cache Components and Partial
Prefetching enabled. Content pages are static by default; interactive explorers
hydrate on the client.
