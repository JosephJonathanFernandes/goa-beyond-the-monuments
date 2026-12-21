---
name: verify-full-stack
description: Verify frontend, backend, API, data, and browser-affecting changes using this repository's exact lint, typecheck, build, pytest, HTTP, and production-smoke workflows. Use after implementation, before commit/push, or whenever test coverage is requested.
---

# Verify full stack

This skill is the single verification procedure. `.agents/rules/testing.md` only selects which checks apply.

1. Classify blast radius from `git status --short` / `git diff --stat`: frontend-only, backend/API/seed/schema, or cross-stack data/contracts (run both stacks — identifiers and counts commonly cross the boundary).
2. Frontend gates from `frontend/`:

```powershell
npm run lint
npx tsc --noEmit
npm run build
```

3. Backend tests from `backend/` when `.venv` exists:

```powershell
.\.venv\Scripts\python.exe -m pytest -v tests/test_api.py
```

If `.venv` is absent, report backend tests as not run — never claim they passed.

4. Route handlers, payloads, metadata, feeds, sitemap, or public API: serve production (`npm run start` from `frontend/`) and check statuses/content. Prefer production for 404s — dev streaming masks final status behavior.
5. Backend endpoint changes: start `.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000` from `backend/` when needed; check happy paths plus unknown slug/claim, invalid filters, and unpublished-draft invisibility.
6. Browser-test only changed interactions (navigation, filters, URL state, dialogs, palette, maps, persistence, reader prefs, downloads, responsive widths, console errors). Say clearly when browser testing was unavailable.
7. Verify outputs: counts, identifiers, source links, permalinks (dossier vs `/evidence#…`), Markdown/JSON/CSV exports, RSS dates, ETag/304, photo credits.
8. Never invent commands: no `npm test` script exists in `frontend/package.json`, and there is no CI workflow under `.github/workflows/`.
9. Report commands run, pass/fail, skipped checks with reasons, and defects found but not fixed.
