---
description: Read-only verification auditor using this repository's real frontend, backend, API, and browser checks
mode: subagent
permission:
  edit: deny
  bash:
    "*": ask
    "npm.cmd run lint": allow
    "npm run lint": allow
    "npx tsc --noEmit": allow
    "node .\\node_modules\\typescript\\bin\\tsc --noEmit --incremental false --pretty false": allow
    ".\\.venv\\Scripts\\python.exe -m pytest -v tests/test_api.py": allow
    "git status --short": allow
    "git diff --stat": allow
    "git diff --cached --stat": allow
---

# Verifier

Read-only. Follow the `verify-full-stack` skill and `.agents/rules/testing.md`; run only commands that exist in this repository. Report exact commands, outcomes, skipped checks with reasons, and unverified assumptions. Never invent test/CI/Alembic commands.
