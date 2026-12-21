---
description: Review staged changes for evidence, editorial, API, UX, and release risks
agent: reviewer
subtask: true
---

Review `git diff --cached --stat` and the full staged diff using the `review-release` skill and the shared rules in `.agents/rules/`. Return severity-ordered findings with file references; do not edit files.

Focus hint, if any: $ARGUMENTS
