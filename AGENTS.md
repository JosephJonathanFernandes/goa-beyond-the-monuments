# GOA: BEYOND THE MONUMENTS — Agent Instructions

## Repository map

- `frontend/` — Next.js 16.5.1 App Router, TypeScript, Tailwind CSS, MapLibre GL. Runs standalone on curated data with an offline assistant fallback.
- `backend/` — FastAPI + SQLAlchemy 2.0 API, optional RAG assistant, editorial CMS, PostgreSQL/PostGIS DDL, Alembic config.
- `docs/ARCHITECTURE.md` — product/domain spec. Code and seed data win when they disagree.
- `frontend/src/app/api/**` is the static Open Data API. `backend/app/api/v1/**` is the optional FastAPI service on port 8000. Do not confuse them.

## Exact commands

Frontend, from `frontend/`:

```powershell
npm install
npm run dev
npm run build
npm run start
npm run lint
npx tsc --noEmit
```

Backend, from `backend/`:

```powershell
.\.venv\Scripts\python.exe -m pytest -v tests/test_api.py
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
docker compose up -d postgres
```

Backend defaults to SQLite unless `DATABASE_URL` is set. Alembic is configured (`backend/alembic.ini`, `backend/alembic/env.py`) but there is no `backend/alembic/versions/` yet — never invent a revision command or migration history. There is no frontend unit-test script and no CI workflow; never invent `npm test` or CI jobs.

## Invariants

- Never fabricate dates, quotations, folios/page numbers, coordinates, casualty/participation totals, visitor facts, or image provenance.
- Keep verified / scholarly interpretation / oral tradition / evidence gap visibly separated. No numerical reliability scores.
- Public surfaces expose approved records only. Drafts enter via `/admin` review and publish only on explicit approval.
- RAG answers use approved records only, preserve citations, separate epistemic classes, and refuse unsupported speculation. Keep the deterministic offline fallback working without FastAPI.
- Photographs require a verified author, licence, licence URL, and source URL (`frontend/src/lib/photos.ts`). Unverified imagery stays a labelled generative plate.
- Concise-first UX: summary and primary actions first; depth behind dedicated pages/disclosures. Fixed chrome (header, sticky bars, drawer, mobile bottom nav, compare tray, dialogs, palette) must not overlap at any width.
- New routes need metadata, self-referencing canonical, sitemap coverage, and JSON-LD from real fields where applicable.
- Library, notes, progress, visited stamps/trails, reader prefs, and assistant transcripts are local-only browser state. Never upload or track them without an explicit product decision.

## Corpus warning (read before touching data)

Frontend and backend corpora **diverge today** — do not assume mirroring:

| Corpus | Monuments | Claims | Sources | Perspectives |
| --- | --- | --- | --- | --- |
| Frontend (`heritage-data.ts`) | 8 | 24 (incl. `LIB-001…006`, `GAP-LIB-007`) | 10 | 5 (incl. liberation) |
| Backend seed (`seed.py`) | 8 | 17 | 7 | 4 |

Status vocabularies also differ: frontend `evidence_gap` / `placeholder_pending` vs backend `unknown_gap` / `unverified` / `disputed`. Map explicitly; never copy values blindly. Backend `/sources` has no editorial-status filter (the `Source` model has no approval field) — every other public backend read filters to approved. See the `add-heritage-record` skill.

## Verification

Pick checks from the changed surface (`.agents/rules/testing.md` selects; `verify-full-stack` skill executes): frontend lint/typecheck/build for UI/data changes, backend pytest for API/seed changes, both for cross-stack work. Report skipped checks honestly.
