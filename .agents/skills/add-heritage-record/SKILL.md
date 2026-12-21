---
name: add-heritage-record
description: Add or revise a monument, claim, source, event, perspective, relation, media credit, or liberation-history record across the frontend curated dataset, backend seed/API, exports, and derived surfaces. Use whenever heritage facts or provenance data change.
---

# Add or revise a heritage record

0. **Divergence check first.** The corpora do not currently match: frontend (`frontend/src/lib/heritage-data.ts`) has 24 claims / 10 sources / 5 perspectives; backend seed (`backend/app/db/seed.py`) has 17 claims / 7 sources / 4 perspectives and no `LIB-*` records. List what exists on each side for your record type, and state in your summary what you mirrored and what you deliberately did not. Never assume a frontend record exists in the backend or vice versa.
1. Identify every identifier touched: monument `slug`, source `sourceCode`/`source_code`, claim ID, era slug, relation, perspective slug, photo file. Monument/perspective/claim/source identifiers must align across stacks for records that exist on both sides.
2. Verify facts before editing. Use existing or newly verified records with author/institution, date/archive reference, evidence category, licence/rights where relevant, and an explicit epistemic note. Never invent page references, folios, dates, coordinates, quotations, or casualty/participation totals.
3. Update the frontend source of truth in `frontend/src/lib/heritage-data.ts` (`CURATED_SOURCES`, `BASELINE_MONUMENTS`, `HISTORICAL_ERAS`, `CURATED_CLAIMS`, `CURATED_PERSPECTIVES`). Preserve `verified` / `scholarly_interpretation` / `oral_tradition` / `evidence_gap` / `placeholder_pending`; add an explicit gap claim when incomplete.
4. Mirror approved records in `backend/app/db/seed.py` (`SEED_SOURCES`, `SEED_MONUMENTS`, perspective seed data in the same file), using backend field names exactly. **Map statuses explicitly — never copy values blindly:**

   | Frontend | Backend | Meaning |
   | --- | --- | --- |
   | `verified` | `verified` | Established baseline |
   | `scholarly_interpretation` | `scholarly_interpretation` | Named interpretation |
   | `oral_tradition` | `oral_tradition` | Community memory |
   | `evidence_gap` | `unknown_gap` | Documented absence |
   | `placeholder_pending` | `unverified` (or `disputed` if contested) | Awaiting verification |

5. If fields change, update together: `backend/app/db/models.py`, `backend/db/schema.sql`, `backend/app/schemas/heritage.py`, the relevant `backend/app/api/v1/` route, and `frontend/src/lib/api.ts` if the UI consumes the contract. Alembic is configured but has no `backend/alembic/versions/` yet — do not fabricate migration history or revision commands.
6. Photographs: add to `frontend/src/lib/photos.ts` only with verified author, licence, licence URL, Commons/source URL, and caption. Credit surfaces are `frontend/src/components/ui/CreditedPhoto.tsx` and `/credits`. Unverified → keep the generative plate.
7. Propagate derived surfaces deliberately: `frontend/src/lib/open-api.ts`, `frontend/src/lib/dossier-export.ts`, `frontend/src/app/api/**`, search (`frontend/src/components/atlas/AtlasIndex.tsx`), feed/sitemap/navigation where a route is created, and any component deriving counts/links from the record.
8. Editorial safety: drafts and AI/community submissions stay in `/admin` review until human approval. Public frontend records must be curated/approved; backend public reads stay approved-only (exception: `/sources`, whose `Source` model has no approval field).
9. Verify via `verify-full-stack`: frontend lint/typecheck/build, backend pytest for seed/API changes, targeted HTTP/browser checks for claims, sources, counts, permalinks, exports.
10. If approved counts change, update assertions in `backend/tests/test_api.py` deliberately. Report every record you could not mirror and every status you had to map.
