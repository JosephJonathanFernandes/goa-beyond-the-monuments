# GOA: BEYOND THE MONUMENTS

*Every monument has more than one story.*

An evidence-based digital heritage platform, museum-grade archive, interactive geospatial explorer, and citation-grounded AI research assistant dedicated to Goa, India.

## Platform Capabilities (Phases 1–6 Complete)
- **Phase 1 — Editorial Foundation**: Museum-grade design system (`Cormorant Garamond`, `Inter`, `JetBrains Mono`), accessible navigation, and 10+ structured pages.
- **Phase 2 — Heritage Knowledge System**: SQLAlchemy 2.0 + Alembic + PostgreSQL/PostGIS schema (`backend/db/schema.sql`), curated verified corpus, and human-in-the-loop **Editorial Verification CMS** (`/admin`) ensuring drafts and AI summaries never auto-publish.
- **Phase 3 — Interactive Exploration**: MapLibre GL Heritage Explorer (`/explore`), multi-facet filtering, 13-section Monument Intelligence Dossiers (`/monuments/[slug]`), and interactive structural hotspot annotators (`/architecture`).
- **Phase 4 — Historical Intelligence**: Historical Perspective Explorer (`/perspectives`), Claim Provenance & Knowledge Gap Registry (`/sources`), and an interactive Monument Relationship Network.
- **Phase 5 — AI Heritage Assistant**: Citation-grounded Python RAG pipeline (`backend/app/rag/`) indexing strictly `approved` records, separating established facts from scholarly interpretations, oral traditions, and knowledge gaps, and refusing unsupported speculation (`/assistant`).
- **Phase 6 — Immersive Experience**: Curated audio storytelling with synchronized transcripts and before-and-after architectural transformation sliders (`/stories`), plus an interactive chronological scrubber (`/timelines`).

## Architecture Overview
See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the complete system specification, database schema, user journeys, design system, and API surface.

## AI Agent Configuration
Shared instructions live in [`AGENTS.md`](AGENTS.md), reusable workflows in [`.agents/skills/`](.agents/skills/), Antigravity scoped rules/agents in [`.agents/rules/`](.agents/rules/) and [`.agents/agents/`](.agents/agents/), and OpenCode agents/commands in [`.opencode/`](.opencode/). Start with the root `AGENTS.md` rather than duplicating its commands or invariants.

## Running Locally

### 1. Backend (FastAPI + RAG)
```powershell
cd backend
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```
- Uses local SQLite (`goa_heritage_dev.db`) automatically by default, or PostgreSQL + PostGIS when `DATABASE_URL` is configured (see `docker-compose.yml`).
- Optional external LLM phrasing for the RAG Assistant (defaults to zero-hallucination `deterministic` grounded synthesis):
  ```env
  RAG_LLM_PROVIDER=gemini   # or openai_compatible
  RAG_API_KEY=your_key_here
  RAG_MODEL=gemini-2.5-flash
  ```
- Run automated backend tests:
  ```powershell
  cd backend
  .\.venv\Scripts\python.exe -m pytest -v tests/test_api.py
  ```

### 2. Frontend (Next.js)
```powershell
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).
