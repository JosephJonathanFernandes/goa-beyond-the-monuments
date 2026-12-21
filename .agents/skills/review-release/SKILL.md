---
name: review-release
description: Review a branch or working diff for evidence integrity, editorial safety, API/data consistency, frontend regressions, accessibility, overlap risks, and release readiness. Use before commit, push, PR creation, or when asked for a release/readiness review.
---

# Review a change or release

Reporting procedure only — substantive checklists live in `.agents/rules/frontend.md`, `.agents/rules/backend-data.md`, and the reviewer agents.

1. Establish the review range; inspect the full diff including untracked files, not just file names.
2. Check, in this order: evidence integrity → editorial/AI safety (incl. draft leakage and offline fallback) → cross-stack consistency (identifiers, status mapping, counts, URLs, API defaults) → frontend quality (boundaries, hydration, metadata, overlap, a11y, print, photos) → local-only privacy.
3. Attach verification evidence from `verify-full-stack`; distinguish executed checks from skipped ones, and harness artifacts (stale tabs after rebuild, dev-streaming 200s) from product defects — confirm suspicions before reporting them as bugs.
4. Report by severity with file/line references; separate blockers, realized risks, and optional follow-ups. Do not modify files during a review unless asked.
