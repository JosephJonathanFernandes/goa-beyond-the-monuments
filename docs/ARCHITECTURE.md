# GOA: BEYOND THE MONUMENTS — Architectural Specification & Initial Deliverables

> *Every monument has more than one story.*

This document establishes the architectural blueprint for **GOA: BEYOND THE MONUMENTS**, covering all seven initial deliverables before Phase 1 implementation and guiding Phases 1–6.

---

## 1. Requirements Analysis

### 1.1 Product Vision & Scope
**GOA: BEYOND THE MONUMENTS** is an evidence-based digital heritage platform, museum-grade archive, and exploratory knowledge system focused on Goa, India. It serves tourists, students, academic researchers, historians, and Goan residents by uniting tangible monuments (forts, temples, churches, heritage houses, archaeological sites) with intangible heritage (oral traditions, village communities, khazan agro-ecology, maritime trade, and architectural craftsmanship).

### 1.2 Functional Requirements
- **Interactive Heritage Explorer**: Map-based discovery using geospatial coordinates (PostGIS) with multi-faceted filtering by region/taluka, historical period, architectural style, heritage category, and cultural significance.
- **Monument Intelligence Pages**: 13-part structured profiles per monument (introduction, historical background, interactive timeline, architectural characteristics, materials/techniques, cultural significance, religious/social context, transformations, conservation status, archival & present-day visuals, geography, references, related monuments).
- **Historical Perspective Explorer**: Side-by-side comparison of established facts vs. competing scholarly interpretations and oral traditions, showing supporting/conflicting sources per claim without false equivalence.
- **Evidence & Source Transparency System**: Claim-level provenance tracking across 7 distinct evidence categories (`primary_source`, `archaeological_evidence`, `academic_publication`, `government_documentation`, `museum_institutional`, `oral_history`, `secondary_source`), with explicit verification statuses (`verified`, `scholarly_interpretation`, `oral_tradition`, `disputed`, `unverified`, `unknown_gap`) — never relying on opaque numerical reliability scores.
- **Architectural Exploration**: Interactive structural annotations, material analysis (laterite, basalt, lime mortar, timber), and stylistic evolution.
- **Discover the Unknown Goa**: Curated exploration of lesser-known sites, traditional Goan houses, sacred groves, ancient infrastructure, and village heritage.
- **AI Heritage Assistant (Phase 5)**: Retrieval-Augmented Generation (RAG) grounded strictly in curated database records and sources, surfacing inline citations, separating fact from interpretation, and explicitly stating when evidence is insufficient or unknown.
- **Editorial CMS & Verification Workflow**: Role-gated administrative curation where AI drafts or community submissions enter `draft` / `in_review` states and require human editorial sign-off before publication.

### 1.3 Non-Functional & Data Integrity Requirements
- **Historical Integrity**: Zero fabricated dates, quotes, archival references, or AI-generated "historical" photographs. Missing records must be explicitly surfaced as knowledge gaps.
- **Colonial Context Neutrality Check**: Colonial-era primary documentation must be contextualized with author/institution attribution rather than treated as unexamined neutral truth.
- **Performance & Accessibility**: Responsive mobile-first editorial layout, WCAG 2.1 AA contrast compliance, full keyboard navigation, skip-to-content landmarks, `prefers-reduced-motion` support, and image optimization (`next/image`) for ordinary connections.

---

## 2. System Architecture

### 2.1 Monorepo Structure
```text
GOA_MONUMENTS/
├── docs/
│   └── ARCHITECTURE.md          # System specification, schema, journeys, roadmap
├── docker-compose.yml           # PostgreSQL 16 + PostGIS 3.4 local dev infrastructure
├── README.md                    # Setup and phase overview
├── backend/
│   ├── requirements.txt         # FastAPI, SQLAlchemy, GeoAlchemy2, Pydantic, RAG deps
│   ├── db/
│   │   └── schema.sql           # Authoritative PostgreSQL + PostGIS DDL
│   └── app/
│       ├── main.py              # FastAPI application + CORS
│       ├── core/config.py       # Environment configuration
│       ├── schemas/heritage.py  # Pydantic v2 domain models & evidence enums
│       └── api/v1/router.py     # Modular REST endpoints
└── frontend/
    └── src/
        ├── app/                 # Next.js App Router (10 main pages)
        ├── components/          # Layout, UI primitives, home & domain modules
        └── lib/                 # Baseline datasets, types, API client helpers
```

### 2.2 Technology Stack & Data Flow
1. **Presentation Layer (`frontend/`)**: Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion (subtle editorial transitions), and MapLibre GL JS (Phase 3 geospatial rendering).
2. **API & Domain Layer (`backend/`)**: Python FastAPI serving versioned REST endpoints (`/api/v1/*`), enforcing Pydantic schema validation, editorial publication state filters, and spatial queries.
3. **Persistence & Geospatial Layer (`PostgreSQL + PostGIS`)**: Relational storage with `GEOGRAPHY(POINT, 4326)` spatial indexing, claim-to-source provenance join tables, and audit trails for editorial verification.
4. **AI & Retrieval Layer (Phase 5)**: Pluggable Python RAG service querying vector embeddings (`pgvector` or local index) over verified claims, sources, and monument dossiers. The generator receives strictly retrieved passages + metadata and enforces a refusal/uncertainty template when no verified passage supports a user query.

---

## 3. Database Schema (PostgreSQL + PostGIS)

Implemented in full DDL at [`backend/db/schema.sql`](../backend/db/schema.sql). Core entities and relationships:

- **`monuments`**: `id (UUID)`, `slug`, `name`, `alternate_names (TEXT[])`, `region` (taluka/area), `category`, `period_label`, `architectural_style`, `primary_materials (TEXT[])`, `coordinates (GEOGRAPHY(POINT, 4326))`, `summary`, `historical_background`, `cultural_significance`, `conservation_status`, `editorial_status`, `created_at`, `updated_at`.
- **`historical_events`**: `id`, `monument_id (FK nullable for pan-Goan events)`, `era_slug`, `title`, `year_start`, `year_end`, `date_precision` (`exact` | `circa` | `century` | `disputed` | `unknown`), `description`, `editorial_status`.
- **`sources`**: `id`, `source_code`, `title`, `author_or_institution`, `publication_date`, `source_category` (enum of 7 evidence classes), `url_or_archive_ref`, `archive_collection`, `license_or_rights`, `notes`.
- **`claims`**: `id`, `claim_identifier` (e.g. `CLM-TSM-001`), `subject_type`, `subject_id`, `claim_text`, `evidence_category`, `verification_status` (`verified` | `scholarly_interpretation` | `oral_tradition` | `disputed` | `unverified` | `unknown_gap`), `epistemic_note`, `last_reviewed_at`, `editorial_status`.
- **`claim_sources`**: `claim_id (FK)`, `source_id (FK)`, `relation` (`supports` | `conflicts` | `contextualizes`), `page_reference`, `excerpt_note`.
- **`perspectives`**: `id`, `slug`, `title`, `subject_summary`, `established_facts_summary`, `open_questions`, `editorial_status`. Linked to `perspective_positions` referencing specific `claims` and `sources`.
- **`architectural_elements`**: `id`, `monument_id (FK)`, `element_name`, `style`, `materials`, `structural_role`, `description`, `annotation_x`, `annotation_y`.
- **`media_assets`**: `id`, `monument_id (FK)`, `asset_type` (`archival_photo` | `present_photo` | `architectural_drawing` | `document_scan`), `title`, `caption`, `alt_text`, `capture_year`, `attribution`, `license`, `archive_reference`, `storage_url`, `is_verified_authentic`.
- **`monument_relations`**: `source_monument_id`, `target_monument_id`, `relationship_type`, `description`, `evidence_claim_id (FK)`.
- **`editorial_reviews`**: `id`, `entity_type`, `entity_id`, `submitted_by`, `reviewer_name`, `origin_type` (`curated_research` | `community_submission` | `ai_assisted_draft`), `review_status` (`draft` | `in_review` | `approved` | `changes_requested` | `rejected`), `review_notes`, `reviewed_at`.

---

## 4. Main User Journeys

1. **Curious Goan Resident ("What don't I know about my own neighbourhood?")**
   - Arrives on Home -> explores *Discover the Unknown Goa* (khazan lands, village heritage, houses) -> opens `/explore` filtered by taluka -> discovers lesser-known sites alongside familiar landmarks -> reads multiple historical layers on a monument dossier.
2. **Academic Researcher / History Student ("What evidence backs this date or attribution?")**
   - Enters `/perspectives` or `/sources` -> inspects a specific claim (`CLM-*`) -> views `supports` vs. `conflicts` source links with page numbers and evidence category badges (`primary_source`, `archaeological_evidence`, `academic_publication`) -> verifies `last_reviewed_at` and known research gaps.
3. **Cultural Traveller ("Understand before visiting")**
   - Browses `/monuments` or `/timelines` -> selects a period or architectural typology on `/architecture` -> reads conservation context, structural details, and connected sites -> asks the `/assistant` specific questions grounded in verified records.
4. **Editorial Reviewer / Heritage Contributor (CMS)**
   - Submits a new monument annotation or archival reference -> record enters `draft` -> reviewer inspects source provenance, licensing, and epistemic label -> approves for publication only after source verification.

---

## 5. Design System

- **Editorial Direction**: Inspired by digital museum archives and cultural monographs—generous whitespace, fine `1px` hairline rules, structured plate captions, zero noisy gradients or glassmorphism.
- **Color Tokens**:
  - Warm Ivory Canvas: `#F6F2E9` (`--bg-ivory`)
  - Archival Paper Surface: `#FBF9F4` (`--bg-paper`)
  - Linen / Warm Stone Tint: `#EDE6D6` (`--bg-linen`)
  - Deep Forest Green: `#1B3B2B` (`--color-forest`), `#12281D` (`--color-forest-deep`)
  - Muted Terracotta: `#A44E36` (`--color-terracotta`)
  - Subtle Gold Accent: `#B89146` (`--color-gold`)
  - Primary Ink: `#1C1A17` (`--color-ink`), Muted Ink: `#57524A` (`--color-ink-muted`)
  - Hairline Border: `#DCD3C2` (`--color-hairline`)
- **Typography**:
  - Display / Headings: `Cormorant Garamond` (editorial serif, high-contrast literary rhythm)
  - Body / UI: `Inter` (clean sans-serif for long-form legibility and controls)
  - Metadata / Identifiers / Dates / Citations: `JetBrains Mono` (tabular archival clarity)
- **Motion & Accessibility**:
  - Subtle vertical reveal (`12px` / `450ms`) via Framer Motion, disabled automatically under `prefers-reduced-motion`.
  - Focus-visible rings in `#A44E36` / `#B89146`, semantic landmarks, skip-to-content link.

---

## 6. API Structure (`/api/v1`)

| Domain | Method & Path | Purpose |
| :--- | :--- | :--- |
| Health | `GET /api/v1/health` | Service and database readiness check |
| Monuments | `GET /api/v1/monuments` | List & filter monuments (region, period, style, category, bbox) |
| Monument Detail | `GET /api/v1/monuments/{slug}` | Full monument dossier + related claims & conservation status |
| Monument Timeline | `GET /api/v1/monuments/{slug}/timeline` | Chronological events with date precision flags |
| Architecture | `GET /api/v1/monuments/{slug}/architecture` | Structural elements, materials, visual annotations |
| Connections | `GET /api/v1/monuments/{slug}/relations` | Evidence-backed historical connections to other sites |
| Claims | `GET /api/v1/claims/{claim_identifier}` | Claim provenance, verification status, supporting/conflicting sources |
| Sources | `GET /api/v1/sources` | Searchable archive bibliography & licensing metadata |
| Perspectives | `GET /api/v1/perspectives` | Competing historical interpretations & evidence comparisons |
| Timelines & Stories | `GET /api/v1/timelines`, `GET /api/v1/stories` | Era overviews and curated narrative essays |
| AI Assistant | `POST /api/v1/assistant/query` | RAG query returning grounded answer, claim citations, and uncertainty flags |
| Editorial CMS | `POST/PATCH /api/v1/admin/editorial/*` | Authenticated draft creation, source attachment, and review sign-off |

---

## 7. Phased Development Roadmap

- **Phase 1: Product Foundation (Current Implementation)**
  - Monorepo structure, PostgreSQL/PostGIS DDL, FastAPI skeleton & Pydantic schemas, editorial design system, responsive navigation across all 10 core routes, homepage, and transparent baseline heritage dataset.
- **Phase 2: Heritage Knowledge System**
  - Database migrations (Alembic), seed scripts with curated primary/ASI/academic citations, full Monument/Claim/Source CRUD, and Editorial CMS review dashboard.
- **Phase 3: Interactive Exploration**
  - MapLibre GL JS interactive map of Goa backed by PostGIS spatial queries, multi-facet filtering, full 13-section Monument Intelligence Pages, and interactive architectural annotation diagrams.
- **Phase 4: Historical Intelligence**
  - Full Perspective Explorer comparing multi-source claims, conflict highlighting, knowledge-gap registry, and monument-to-monument relationship graphs.
- **Phase 5: AI Heritage Assistant**
  - Document chunking & embedding pipeline over approved database records, citation-enforced RAG endpoint, epistemic confidence/uncertainty guardrails, and interactive chat UI.
- **Phase 6: Immersive Experience**
  - Archival vs. present-day image comparison slider, curated audio storytelling with transcripts, enhanced chronological timelines, and lightweight interactive spatial views.
