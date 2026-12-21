---
trigger: model_decision
description: Choose the repository's real frontend, backend, API, data, and browser verification steps based on the files changed.
---

# Testing scoped rule

Selection only — execution procedure lives in the `verify-full-stack` skill.

- `frontend/src/**` changed → frontend lint + typecheck; add production build for route/rendering/data/metadata/bundle changes.
- `backend/**` changed → backend pytest (when `.venv` exists) + targeted HTTP checks incl. unknown IDs and approval boundaries.
- Heritage data, seeds, schemas, exports, Open Data API, RSS, sitemap, or counts changed → run both stacks; identifier/count drift is the common failure.
- Layout/dialogs/maps/fixed chrome/local storage/speech/geolocation/downloads changed → browser interaction checks at relevant widths; separate console errors from stale-tab/rebuild artifacts.
- No frontend unit-test script exists and there is no CI workflow — never invent `npm test`, Playwright, or CI commands.
- Report exactly what ran, passed, failed, or was skipped (venv/server/browser unavailable).
