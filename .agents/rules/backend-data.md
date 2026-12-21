---
trigger: glob
globs: backend/app/**/*.py, backend/db/schema.sql, backend/tests/test_api.py
description: Backend evidence, editorial, schema, and API conventions
---

# Backend and data scoped rule

- Approved-only public reads — with one documented exception: `GET /api/v1/sources` has no editorial filter because the `Source` model has no approval field. Monuments, claims, events, perspectives, relations, and RAG all filter to `editorial_status == "approved"`. Drafts/in-review/changes-requested/rejected/archived records must never reach public responses, exports, or assistant retrieval.
- Provenance is explicit: evidence category, verification status, epistemic note, source relation (`supports`/`conflicts`/`contextualizes`), page reference only when verified.
- Never fabricate dates, coordinates, quotations, archival refs, page numbers, or casualty/participation totals. Use evidence gaps when incomplete.
- Colonial records are attributed and contextualized, never quoted as neutral truth; competing accounts stay visibly competing.
- Keep `backend/app/db/models.py`, `backend/db/schema.sql`, `backend/app/schemas/heritage.py`, `backend/app/db/seed.py`, routes, and `backend/tests/test_api.py` aligned. Check enum drift first: backend status vocabulary (`verified`, `scholarly_interpretation`, `oral_tradition`, `disputed`, `unverified`, `unknown_gap`) differs from the frontend's (`evidence_gap`, `placeholder_pending` have no direct backend equivalents — map per the `add-heritage-record` skill).
- Corpus divergence is real today: backend seed = 8 monuments / 17 claims / 7 sources / 4 perspectives, no `LIB-*` liberation records (frontend has 24/10/5 incl. liberation). Never assume a frontend record exists in the seed; report unmirrored records instead of forcing them.
- Alembic is configured (`backend/alembic.ini`, `backend/alembic/env.py`) but `backend/alembic/versions/` does not exist yet — do not invent revision commands or claim migration history. The app creates tables via `init_db()` and seeds idempotently on lifespan start.
- RAG (`backend/app/rag/`): approved corpus only, citation-grounded, facts/interpretations/oral/gaps separated, refusal over speculation, deterministic fallback preserved.
- Count changes are test changes: update `backend/tests/test_api.py` assertions deliberately and verify draft slugs stay invisible (404) on public endpoints.
